const express = require("express");
const dontenv = require("dotenv");
const cors = require("cors");
dontenv.config();
const { MongoClient, ServerApiVersion, ObjectId } = require("mongodb");

const app = express();
const port = process.env.PORT;
// <----------middileWere------->
app.use(cors());
app.use(express.json());

// <------------mongodb connect----------->
const uri = process.env.MONGO_DB;
const client = new MongoClient(uri, {
  serverApi: {
    version: ServerApiVersion.v1,
    strict: true,
    deprecationErrors: true,
  },
});

const run = async () => {
  try {
    await client.connect();
    const db = client.db("wanderlust");
    const destinationCollection = db.collection("destinations");
    const bookingCollection = db.collection("booking");

    app.get("/destinations", async (req, res) => {
      const result = await destinationCollection.find().toArray();
      res.json(result);
    });

    app.post("/destinations", async (req, res) => {
      const destinationsData = req.body;
      const result = await destinationCollection.insertOne(destinationsData);
      res.send(result);
    });

    app.get(
      "/destinations/:id",
      (req, res, next) => {
        const header = req.headers.authorization;
        if (header === "logged in") {
          next();
        } else {
          res.status(401).json({ message: "Sourav Undifind" });
        }
      },
      async (req, res) => {
        const { id } = req.params;
        const result = await destinationCollection.findOne({
          _id: new ObjectId(id),
        });
        res.json(result);
      },
    );

    app.patch("/destinations/:id", async (req, res) => {
      const { id } = req.params;
      const updateData = req.body;
      const result = await destinationCollection.updateOne(
        { _id: new ObjectId(id) },
        { $set: updateData },
      );
      res.send(result);
    });

    app.delete("/destinations/:id", async (req, res) => {
      const { id } = req.params;
      const result = await destinationCollection.deleteOne({
        _id: new ObjectId(id),
      });
      res.send(result);
    });

    app.get("/myBooking/:userId", async (req, res) => {
      const { userId } = req.params;
      const result = await bookingCollection.find({ userId: userId }).toArray();
      res.json(result);
    });

    app.post("/booking", async (req, res) => {
      const bookingData = req.body;
      const result = await bookingCollection.insertOne(bookingData);
      res.send(result);
    });

    app.delete("/booking/:bookingId", async (req, res) => {
      const { bookingId } = req.params;
      const result = await bookingCollection.deleteOne({
        _id: new ObjectId(bookingId),
      });
      res.send(result);
    });

    await client.db("admin").command({ ping: 1 });
    console.log(
      "Pinged your deployment. You successfully connected to MongoDB!",
    );
  } finally {
    // await client.close();
  }
};

run().catch(console.dir);

app.get("/", (req, res) => {
  res.send("Hello World!");
});

app.listen(port, () => {
  console.log(`Example app listening on port ${port}`);
});
