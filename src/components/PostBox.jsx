import { useState } from 'react'
import { supabase } from '../lib/supabase'
import styles from './PostBox.module.css'

const MAX_LENGTH = 280

export default function PostBox({ session, username, onPosted }) {
  const [content, setContent] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const remaining = MAX_LENGTH - content.length
  const isOverLimit = remaining < 0

  async function handleSubmit(e) {
    e.preventDefault()
    if (!content.trim() || isOverLimit) return
    setError('')
    setLoading(true)

    const { error } = await supabase.from('posts').insert({
      user_id: session.user.id,
      username,
      content: content.trim(),
    })

    if (error) {
      setError('投稿に失敗しました: ' + error.message)
    } else {
      setContent('')
      onPosted()
    }
    setLoading(false)
  }

  return (
    <form className={styles.container} onSubmit={handleSubmit}>
      <div className={styles.avatar}>
        {(username || '?')[0].toUpperCase()}
      </div>
      <div className={styles.inputArea}>
        <textarea
          className={styles.textarea}
          placeholder="いまどうしてる？"
          value={content}
          onChange={e => setContent(e.target.value)}
          rows={3}
          maxLength={MAX_LENGTH + 10}
        />
        {error && <p className={styles.error}>{error}</p>}
        <div className={styles.footer}>
          <span className={`${styles.counter} ${remaining < 20 ? styles.counterWarn : ''} ${isOverLimit ? styles.counterOver : ''}`}>
            {remaining}
          </span>
          <button
            className={styles.button}
            type="submit"
            disabled={loading || !content.trim() || isOverLimit}
          >
            {loading ? '投稿中...' : 'ポスト'}
          </button>
        </div>
      </div>
    </form>
  )
}
