const express = require("express");
const cors = require("cors");
const { MongoClient, ObjectId } = require("mongodb");
const admin = require("./firebase");
require("dotenv").config();

const app = express();
app.use(cors());
app.use(express.json());

const mongoURL = process.env.MONGO_URL;
const dbName = "voice-notes-manager";
const collectionName = "notes";

function verifyToken(req, res, next) {
        const authHeader = req.headers.authorization || "";
        const token = authHeader.replace("Bearer ", "");

        if (!token) return res.status(401).send("Unauthorized");

        admin
                .auth()
                .verifyIdToken(token)
                .then((decodedToken) => {
                        req.user = decodedToken;
                        next();
                })
                .catch((err) => {
                        res.status(401).send("Invalid Token");
                });
}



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

app.post("/create-note", verifyToken, (req, res) => {
        const note = {
                ...req.body,
                userId: req.user.uid,
                createdAt: new Date(),
        };

        getDB((collection, client) => {
                collection
                        .insertOne(note)
                        .then((result) => {
                                res.status(201).send(result);
                                client.close();
                        })
                        .catch((err) => {
                                res.status(500).send(err);
                                client.close();
                        });
        });
});

app.get("/my-notes", verifyToken, (req, res) => {
        getDB((collection, client) => {
                collection
                        .find({ userId: req.user.uid })
                        .toArray()
                        .then((notes) => {
                                res.send(notes);
                                client.close();
                        })
                        .catch(err => {
                                res.send(err);
                                client.close();
                        });
        });
});

app.delete("/delete-note", verifyToken, (req, res) => {
        const { _id } = req.body;

        getDB((collection, client) => {
                collection
                        .deleteOne({ _id: new ObjectId(_id), userId: req.user.uid })
                        .then((result) => {
                                if (result.deletedCount === 0) {
                                        res.status(404).send("Note not found or unauthorized");
                                } else {
                                        res.send("Deleted successfully");
                                }
                                client.close();
                        });
        });
});

app.patch("/update-note", verifyToken, (req, res) => {
        const filter = { _id: new ObjectId(req.body._id), userId: req.user.uid };

        const data = { $set: { title: req.body.title, text: req.body.text } };
        getDB((collection, client) => {
                collection.updateOne(filter, data)
                        .then(result => {
                                console.log(result);
                                res.status(200).send(result);
                        })
                        .catch(err => {
                                res.status(500).send(err);
                        });
        });
});


app.listen(8000, () => {
        console.log("Server Running at post 8000");
});