# 🔧 Désactiver Redis (Solution aux Erreurs Redis)

## ❌ Problème
Vous voyez des erreurs répétées :
```
❌ Redis connection error: ECONNREFUSED ::1:6379
```

Cela signifie que Redis n'est pas installé ou ne tourne pas sur votre machine.

---

## ✅ Solution Rapide : Désactiver Redis

### Option 1: Ajouter dans `.env` (Recommandé)

Ouvrir `backend/.env` et ajouter cette ligne :

```env
REDIS_ENABLED=false
```

Puis redémarrer le serveur :
```bash
npm run dev
```

**Résultat attendu :**
```
⚠️ Redis disabled via REDIS_ENABLED=false — using noop cache client
✅ Database connected successfully
🚀 Server running on port 5000
```

**Plus d'erreurs Redis !** ✅

---

### Option 2: Installer Redis (Si vous voulez utiliser le cache)

#### Sur Windows :
1. Télécharger Redis pour Windows : https://github.com/microsoftarchive/redis/releases
2. Ou utiliser WSL (Windows Subsystem for Linux)
3. Ou utiliser Docker :
   ```bash
   docker run -d -p 6379:6379 redis:alpine
   ```

#### Sur Mac :
```bash
brew install redis
brew services start redis
```

#### Sur Linux :
```bash
sudo apt-get install redis-server
sudo systemctl start redis
```

---

## 📝 Note

**Le cache Redis est optionnel !**

- ✅ L'application fonctionne **sans Redis**
- ✅ Les fonctionnalités principales marchent normalement
- ⚠️ Seul le cache (pour améliorer les performances) sera désactivé
- ✅ Pour le développement, ce n'est pas un problème

---

## 🎯 Solution Recommandée

**Pour le développement : Désactiver Redis**

Ajouter dans `backend/.env` :
```env
REDIS_ENABLED=false
```

C'est la solution la plus simple et rapide ! ✅

