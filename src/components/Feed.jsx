import { useState, useEffect, useCallback } from 'react'
import { supabase } from '../lib/supabase'
import PostBox from './PostBox'
import styles from './Feed.module.css'

export default function Feed({ session }) {
  const [posts, setPosts] = useState([])
  const [loading, setLoading] = useState(true)

  const username = session.user.user_metadata?.username || session.user.email.split('@')[0]

  const fetchPosts = useCallback(async () => {
    const { data, error } = await supabase
      .from('posts')
      .select('*')
      .order('created_at', { ascending: false })
      .limit(50)

    if (!error) setPosts(data)
    setLoading(false)
  }, [])

  useEffect(() => {
    fetchPosts()

    const channel = supabase
      .channel('posts')
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'posts' }, payload => {
        setPosts(prev => [payload.new, ...prev])
      })
      .subscribe()

    return () => supabase.removeChannel(channel)
  }, [fetchPosts])

  async function handleLogout() {
    await supabase.auth.signOut()
  }

  function formatDate(dateStr) {
    const date = new Date(dateStr)
    const now = new Date()
    const diff = Math.floor((now - date) / 1000)
    if (diff < 60) return `${diff}秒前`
    if (diff < 3600) return `${Math.floor(diff / 60)}分前`
    if (diff < 86400) return `${Math.floor(diff / 3600)}時間前`
    return date.toLocaleDateString('ja-JP')
  }

  return (
    <div className={styles.container}>
      <header className={styles.header}>
        <h1 className={styles.headerTitle}>ホーム</h1>
        <div className={styles.headerRight}>
          <span className={styles.userLabel}>@{username}</span>
          <button className={styles.logoutButton} onClick={handleLogout}>ログアウト</button>
        </div>
      </header>

      <PostBox session={session} username={username} onPosted={fetchPosts} />

      <div className={styles.feed}>
        {loading ? (
          <div className={styles.loadingText}>読み込み中...</div>
        ) : posts.length === 0 ? (
          <div className={styles.empty}>まだ投稿がありません。最初の投稿をしてみましょう！</div>
        ) : (
          posts.map(post => (
            <article key={post.id} className={styles.post}>
              <div className={styles.avatar}>
                {(post.username || '?')[0].toUpperCase()}
              </div>
              <div className={styles.postBody}>
                <div className={styles.postMeta}>
                  <span className={styles.postUser}>@{post.username || '不明'}</span>
                  <span className={styles.postTime}>{formatDate(post.created_at)}</span>
                </div>
                <p className={styles.postContent}>{post.content}</p>
              </div>
            </article>
          ))
        )}
      </div>
    </div>
  )
}
