
const express = require("express");
const express = require("express");
const { ObjectId } = require("mongodb");
const getDB = require("./database");
const router = express.Router();

router.post("/create-note", (req, res) => {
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

router.get("/my-notes", (req, res) => {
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

router.delete("/delete-note", (req, res) => {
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

router.patch("/update-note", (req, res) => {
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

module.exports = router;
