const fs = require('fs');
const { Client } = require('pg');

// ---------------------------------------------------------
// 1. CONFIGURATION (Modifie le mot de passe ici !)
// ---------------------------------------------------------
const client = new Client({
  user: 'postgres',
  host: 'localhost',
  database: 'db_cameroun',
  password: 'admin', // <--- METS TON MOT DE PASSE ICI le mien c'est 'admin' !
  port: 5432,
});

// ---------------------------------------------------------
// 2. DONNÉES SIMULÉES (Pour avoir quelque chose à afficher)
// ---------------------------------------------------------
const donneesFictives = {
  'Adamaoua': { cacao: 0, cafe: 500, bovins: 1500000, coton: 5000 },
  'Centre': { cacao: 250000, cafe: 10000, bovins: 20000, manioc: 500000 },
  'Est': { cacao: 80000, cafe: 15000, bois: 800000, or: 500 },
  'Extreme-Nord': { coton: 300000, bovins: 800000, mil: 600000, oignon: 100000 },
  'Littoral': { cacao: 60000, cafe: 40000, banane: 300000, peche: 150000 },
  'Nord': { coton: 200000, bovins: 600000, arachide: 150000, riz: 50000 },
  'Nord-Ouest': { cafe: 40000, pomme_de_terre: 300000, the: 5000, mais: 200000 },
  'Ouest': { cafe: 60000, tomate: 200000, mais: 400000, porc: 80000 },
  'Sud': { cacao: 120000, hevea: 40000, peche: 50000, bois: 300000 },
  'Sud-Ouest': { cacao: 180000, banane: 250000, huile_palme: 400000, the: 2000 }
};

async function lancerImport() {
  try {
    // Connexion à la base
    await client.connect();
    console.log("--> Connecté à la base de données !");

    // Lecture du fichier GeoJSON
    console.log("--> Lecture du fichier carte...");
    const rawData = fs.readFileSync('./cameroun_regions.json');
    const geojson = JSON.parse(rawData);

    // Boucle sur chaque région du fichier
    for (const feature of geojson.features) {
      // On cherche le nom de la région dans les propriétés du fichier
      // Les fichiers HDX utilisent souvent 'ADM1_FR' ou 'admin1Name_fr'
      let nomRegion = feature.properties.adm1_name1;
      
      console.log(`Traitement de la région : ${nomRegion}`);

      // On récupère les stats (ou des zéros si on trouve pas le nom exact)
      // On utilise une petite astuce pour gérer les accents (Adamaoua vs ADAMAOUA)
      let stats = null;
      // Recherche simple
      if (donneesFictives[nomRegion]) stats = donneesFictives[nomRegion];
      // Recherche insensible à la casse (majuscule/minuscule)
      else {
          const cle = Object.keys(donneesFictives).find(key => 
              key.toLowerCase() === nomRegion.toLowerCase()
          );
          stats = cle ? donneesFictives[cle] : { info: "Pas de données simulées" };
      }

      // La requête SQL d'insertion
      const query = `
        INSERT INTO regions_production (nom_region, production_info, geom)
        VALUES ($1, $2, ST_SetSRID(ST_GeomFromGeoJSON($3), 4326))
      `;

      // Exécution de la requête
      await client.query(query, [
        nomRegion,
        JSON.stringify(stats),
        JSON.stringify(feature.geometry)
      ]);
    }

    console.log("--> SUCCÈS : Toutes les régions ont été importées !");

  } catch (erreur) {
    console.error("--> ERREUR :", erreur);
  } finally {
    await client.end();
  }
}

lancerImport();