
const admin = require("../config/firebase");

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

module.exports = verifyToken;
