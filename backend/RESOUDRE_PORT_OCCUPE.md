# 🔧 Résoudre l'Erreur "Port 5000 Already in Use"

## ❌ Erreur
```
Error: listen EADDRINUSE: address already in use :::5000
```

Cela signifie qu'un autre processus utilise déjà le port 5000.

---

## ✅ Solutions

### Solution 1: Trouver et Arrêter le Processus (Recommandé)

#### Étape 1: Trouver le processus
```powershell
# Dans PowerShell (en tant qu'administrateur)
netstat -ano | findstr :5000
```

Cela affichera quelque chose comme:
```
TCP    0.0.0.0:5000    0.0.0.0:0    LISTENING    12345
```

Le dernier nombre (12345) est le PID (Process ID).

#### Étape 2: Arrêter le processus
```powershell
# Remplacer 12345 par le PID trouvé
taskkill /PID 12345 /F
```

#### Étape 3: Redémarrer le serveur
```bash
npm run dev
```

---

### Solution 2: Changer le Port (Plus Simple)

#### Étape 1: Modifier le fichier `.env`
Ouvrir `backend/.env` et changer le port:

```env
PORT=5001
# ou
PORT=3000
# ou
PORT=8000
```

#### Étape 2: Redémarrer le serveur
```bash
npm run dev
```

Le serveur démarrera sur le nouveau port (ex: `http://localhost:5001/api/health`)

---

### Solution 3: Script Automatique

Créer un script pour trouver et arrêter automatiquement le processus:

```powershell
# Trouver et arrêter le processus sur le port 5000
$port = 5000
$process = Get-NetTCPConnection -LocalPort $port -ErrorAction SilentlyContinue
if ($process) {
    $pid = $process.OwningProcess
    Stop-Process -Id $pid -Force
    Write-Host "Processus sur le port $port arrêté (PID: $pid)"
} else {
    Write-Host "Aucun processus trouvé sur le port $port"
}
```

---

## 🔍 Vérifier si le Port est Libre

```powershell
# Vérifier si le port 5000 est libre
netstat -ano | findstr :5000
```

Si rien n'est affiché, le port est libre.

---

## 💡 Astuce

**Pour éviter ce problème à l'avenir:**
- Toujours arrêter proprement le serveur avec `Ctrl + C`
- Vérifier qu'aucun autre terminal n'a le serveur en cours d'exécution
- Utiliser un port différent si nécessaire

---

## ✅ Solution Rapide (Recommandée)

**Changer le port dans `.env`:**

1. Ouvrir `backend/.env`
2. Changer `PORT=5000` en `PORT=5001`
3. Redémarrer: `npm run dev`

C'est la solution la plus simple et rapide ! ✅

