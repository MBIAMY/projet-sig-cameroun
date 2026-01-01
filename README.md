# 🇨🇲 Projet 5GI : Cartographie Web des Bassins de Production au Cameroun

Ce projet est une application de **Web-Mapping interactive** réalisée dans le cadre du module SIG de 5ème année (Génie Informatique).

Elle permet de visualiser la répartition spatiale des activités économiques (Agriculture et Élevage) au Cameroun selon le découpage administratif (Régions et Départements).

---

## 🚀 Fonctionnalités

- **Visualisation Interactive** : Carte du Cameroun avec zoom et navigation fluide.
- **Granularité Administrative** :
  - Niveau 1 : 10 Régions.
  - Niveau 2 : 58 Départements.
- **Filtres Thématiques** : Visualisation des bassins de production par filière :
  - 🍫 Agriculture (Cacao, Coton).
  - 🐄 Élevage (Bovins).
- **Navigation Hiérarchique** : Sélection d'une région -> Zoom auto -> Affichage des départements associés.
- **Mise en évidence** : Contour dynamique (Highlight) lors de la sélection d'un département.
- **Légende Dynamique** : S'adapte selon le thème choisi.

---

## 🛠️ Stack Technique

- **Base de données** : PostgreSQL + Extension **PostGIS** (Stockage spatial).
- **Backend (API)** : Node.js + Express (API REST).
- **Frontend** : HTML5, CSS3, **Leaflet.js** (Moteur cartographique).
- **Données** : Format GeoJSON (Source : HDX) + Données simulées pour le prototype.

---

## 📋 Prérequis

Avant de commencer, assurez-vous d'avoir installé :
1.  **Node.js** (v14 ou supérieur).
2.  **PostgreSQL** (v13 ou supérieur).
3.  **PostGIS** (installé via StackBuilder ou l'installateur Postgres).

---

## ⚙️ Installation et Configuration

### 1. Cloner ou télécharger le projet
Placez-vous dans le dossier du projet :
```bash
cd projet-sig-cameroun

2. Installer les dépendances
code
Bash
npm install
3. Configuration de la Base de Données
Ouvrez pgAdmin (ou votre terminal SQL).
Créez une nouvelle base de données nommée db_cameroun.
Ouvrez le Query Tool de cette base et exécutez le script suivant pour activer PostGIS et créer les tables :

--------------------------------------------------------------------------------------------------------------------------------
-- Activer l'extension spatiale
CREATE EXTENSION IF NOT EXISTS postgis;

-- Table des Régions
CREATE TABLE regions_production (
    id SERIAL PRIMARY KEY,
    nom_region VARCHAR(100),
    production_info JSONB,
    geom GEOMETRY(MultiPolygon, 4326)
);

-- Table des Départements
CREATE TABLE departements_production (
    id SERIAL PRIMARY KEY,
    nom_departement VARCHAR(100),
    nom_region_parente VARCHAR(100),
    production_info JSONB,
    geom GEOMETRY(MultiPolygon, 4326)
);
CREATE INDEX idx_dept_geom ON departements_production USING GIST (geom);

--------------------------------------------------------------------------------------------------------------------------------


4. Configuration du Serveur
Ouvrez les fichiers server.js, import_data.js et import_departements.js.
Modifiez la ligne suivante avec votre mot de passe PostgreSQL :

password: 'votre_mot_de_passe',


📥 Importation des Données
Assurez-vous que les fichiers cameroun_regions.json et cameroun_departements.json sont bien présents à la racine du projet.
Lancez les scripts d'importation :
code
Bash
# 1. Importer les Régions
node import_data.js

# 2. Importer les Départements
node import_departements.js

(Vous devriez voir un message de succès dans la console).

▶️ Lancement de l'application
Démarrez le serveur Node.js :
code
Bash
node server.js
Ouvrez votre navigateur web et accédez à :
👉 http://localhost:3000