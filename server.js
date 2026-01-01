const express = require('express');
const cors = require('cors');
const { Client } = require('pg');

const app = express();
const port = 3000;

// On autorise tout le monde à lire les données (CORS)
app.use(cors());

// Dire au serveur de distribuer les fichiers du dossier "public"
app.use(express.static('public'));

// CONFIGURATION DE LA BASE DE DONNÉES
// (Mets le même mot de passe que tout à l'heure)
const client = new Client({
  user: 'postgres',
  host: 'localhost',
  database: 'db_cameroun',
  password: 'admin', // <--- ATTENTION : Remets ton mot de passe ici le mien c'est 'admin' !
  port: 5432,
});

client.connect();

// ----------------------------------------------------
// NOTRE GUICHET (API) : http://localhost:3000/api/regions
// ----------------------------------------------------
app.get('/api/regions', async (req, res) => {
  try {
    // La requête SQL magique
    // Elle demande : "Donne-moi le nom, la production, et transforme la géométrie en format GeoJSON"
    const result = await client.query(`
      SELECT 
        nom_region, 
        production_info, 
        ST_AsGeoJSON(geom) as geometry 
      FROM regions_production
    `);

    // On prépare le format exact que Leaflet (la carte) attend
    // C'est un format standard appelé "FeatureCollection"
    const geoJsonData = {
      type: "FeatureCollection",
      features: result.rows.map(row => ({
        type: "Feature",
        properties: {
          nom: row.nom_region,
          production: row.production_info
        },
        geometry: JSON.parse(row.geometry) // PostGIS renvoie du texte, on le remet en objet JSON
      }))
    };

    // On envoie le paquet au site web
    res.json(geoJsonData);

  } catch (err) {
    console.error(err);
    res.status(500).send("Erreur serveur");
  }
});

// --- NOUVEAU : Route pour les départements ---
app.get('/api/departements', async (req, res) => {
  try {
    const result = await client.query(`
      SELECT nom_departement, nom_region_parente, production_info, ST_AsGeoJSON(geom) as geometry 
      FROM departements_production
    `);

    const geoJsonData = {
      type: "FeatureCollection",
      features: result.rows.map(row => ({
        type: "Feature",
        properties: {
          nom: row.nom_departement,
          region_parente: row.nom_region_parente,
          type_admin: 'departement',
          production: row.production_info
        },
        geometry: JSON.parse(row.geometry)
      }))
    };
    res.json(geoJsonData);
  } catch (err) {
    console.error(err);
    res.status(500).send("Erreur");
  }
});

// On démarre le serveur
app.listen(port, () => {
  console.log(`🚀 Serveur démarré ! Va voir ici : http://localhost:${port}/api/regions`);
});