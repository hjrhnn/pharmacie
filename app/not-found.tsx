export default function NotFound() {
  return (
    <div style={{ 
      display: 'flex', 
      flexDirection: 'column',
      alignItems: 'center', 
      justifyContent: 'center', 
      height: '100vh' 
    }}>
      <h1>404 - Page introuvable</h1>
      <a href="/">Retour à l'accueil</a>
    </div>
  )
}