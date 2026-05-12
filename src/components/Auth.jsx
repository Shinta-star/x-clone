import { useState } from 'react'
import { supabase } from '../lib/supabase'
import styles from './Auth.module.css'

export default function Auth() {
  const [isLogin, setIsLogin] = useState(true)
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [username, setUsername] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState('')

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')
    setMessage('')
    setLoading(true)

    try {
      if (isLogin) {
        const { error } = await supabase.auth.signInWithPassword({ email, password })
        if (error) throw error
      } else {
        if (!username.trim()) throw new Error('ユーザー名を入力してください')
        const { data, error } = await supabase.auth.signUp({
          email,
          password,
          options: { data: { username: username.trim() } },
        })
        if (error) throw error
        if (data.user && !data.session) {
          setMessage('確認メールを送信しました。メールを確認してください。')
        }
      }
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className={styles.container}>
      <div className={styles.logo}>𝕏</div>
      <h1 className={styles.title}>{isLogin ? 'ログイン' : 'アカウント作成'}</h1>

      <form onSubmit={handleSubmit} className={styles.form}>
        {!isLogin && (
          <input
            className={styles.input}
            type="text"
            placeholder="ユーザー名"
            value={username}
            onChange={e => setUsername(e.target.value)}
            required
          />
        )}
        <input
          className={styles.input}
          type="email"
          placeholder="メールアドレス"
          value={email}
          onChange={e => setEmail(e.target.value)}
          required
        />
        <input
          className={styles.input}
          type="password"
          placeholder="パスワード（6文字以上）"
          value={password}
          onChange={e => setPassword(e.target.value)}
          required
          minLength={6}
        />

        {error && <p className={styles.error}>{error}</p>}
        {message && <p className={styles.message}>{message}</p>}

        <button className={styles.button} type="submit" disabled={loading}>
          {loading ? '処理中...' : isLogin ? 'ログイン' : '登録する'}
        </button>
      </form>

      <p className={styles.toggle}>
        {isLogin ? 'アカウントをお持ちでないですか？' : '既にアカウントをお持ちですか？'}
        {' '}
        <button className={styles.link} onClick={() => { setIsLogin(!isLogin); setError(''); setMessage('') }}>
          {isLogin ? '新規登録' : 'ログイン'}
        </button>
      </p>
    </div>
  )
}
