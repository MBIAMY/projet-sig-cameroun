const fs = require('fs');
const { Client } = require('pg');

const client = new Client({
  user: 'postgres',
  host: 'localhost',
  database: 'db_cameroun',
  password: 'admin', // <--- ATTENTION : Remets ton mot de passe ici ! le mien c'est 'admin' !
  port: 5432,
});

async function importDept() {
  try {
    await client.connect();
    console.log("Connecté ! Importation des départements en cours...");

    const rawData = fs.readFileSync('./cameroun_departements.json');
    const geojson = JSON.parse(rawData);

    let compteur = 0;

    for (const feature of geojson.features) {
      const p = feature.properties;

      // --- CORRECTION ICI ---
      // On cherche le nom Français (souvent fini par 1 ou _fr)
      // On teste plusieurs possibilités pour être sûr de trouver
      const nomDept = p.adm2_name1 || p.ADM2_FR || p.adm2_fr || p.adm2_name || "Inconnu";
      const nomRegion = p.adm1_name1 || p.ADM1_FR || p.adm1_fr || p.adm1_name || "Inconnu";

      // On vérifie qu'on a bien trouvé (sinon on affiche une alerte)
      if (!nomDept || nomDept === "Inconnu") {
          console.warn("⚠️ Attention : Nom département introuvable pour une zone");
      }

      // Données simulées
      const stats = {
        cacao: Math.random() > 0.7 ? Math.floor(Math.random() * 50000) : 0,
        bovins: Math.random() > 0.5 ? Math.floor(Math.random() * 20000) : 0,
        coton: (nomRegion === 'Extreme-Nord' || nomRegion === 'Nord') ? Math.floor(Math.random() * 100000) : 0
      };

      const query = `
        INSERT INTO departements_production (nom_departement, nom_region_parente, production_info, geom)
        VALUES ($1, $2, $3, ST_SetSRID(ST_GeomFromGeoJSON($4), 4326))
      `;

      await client.query(query, [
        nomDept, 
        nomRegion, 
        JSON.stringify(stats), 
        JSON.stringify(feature.geometry)
      ]);
      
      compteur++;
    }
    console.log(`✅ Terminé ! ${compteur} départements importés.`);
  } catch (e) {
    console.error("Erreur :", e);
  } finally {
    client.end();
  }
}

importDept();