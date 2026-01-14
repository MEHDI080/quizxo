# 🔧 Résoudre l'Erreur "Port 5000 Already in Use"

## ❌ Problème
```
Error: listen EADDRINUSE: address already in use :::5000
```

Le port 5000 est déjà utilisé par un autre processus.

---

## ✅ Solution 1: Arrêter le Processus (Recommandé)

### Étape 1: Trouver le processus
```bash
netstat -ano | findstr :5000
```

### Étape 2: Voir quel programme utilise le port
```bash
tasklist | findstr <PID>
```
(Remplacez `<PID>` par le numéro trouvé, ex: 52068)

### Étape 3: Arrêter le processus
```bash
taskkill /PID <PID> /F
```

**Exemple:**
```bash
taskkill /PID 52068 /F
```

### Étape 4: Redémarrer le serveur
```bash
npm run dev
```

---

## ✅ Solution 2: Changer le Port (Alternative)

### Étape 1: Modifier le fichier `.env`

Ajouter ou modifier:
```env
PORT=5001
```

### Étape 2: Redémarrer le serveur
```bash
npm run dev
```

Le serveur démarrera sur le port 5001.

### Étape 3: Tester
```
http://localhost:5001/api/health
```

---

## 🔍 Vérifier les Ports Utilisés

Pour voir tous les ports utilisés:
```bash
netstat -ano | findstr LISTENING
```

---

## 💡 Astuce

Si c'est une ancienne instance de votre serveur qui tourne encore:
1. Fermer tous les terminaux
2. Redémarrer le terminal
3. Relancer `npm run dev`

---

## ✅ Solution Rapide (Windows PowerShell)

```powershell
# Trouver et arrêter le processus sur le port 5000
$process = Get-NetTCPConnection -LocalPort 5000 -ErrorAction SilentlyContinue | Select-Object -ExpandProperty OwningProcess
if ($process) {
    Stop-Process -Id $process -Force
    Write-Host "Processus arrêté"
}
```

Puis relancer:
```bash
npm run dev
```

