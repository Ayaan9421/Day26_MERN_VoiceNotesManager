
const { MongoClient } = require("mongodb");
require("dotenv").config();

const mongoURL = process.env.MONGO_URL;
const dbName = "voice-notes-manager";
const collectionName = "notes";

function getDB(callback) {
    MongoClient.connect(mongoURL)
        .then((client) => {
            const db = client.db(dbName);
            const collection = db.collection(collectionName);
            callback(collection, client);
        })
        .catch((err) => {
            console.log("Mongodb connection error= " + err);
        });
}

module.exports = getDB;
