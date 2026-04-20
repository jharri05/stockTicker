const express = require('express');
const { MongoClient } = require('mongodb');
const app = express();

app.set('view engine', 'ejs');
app.use(express.urlencoded({ extended: true }));

const uri = "mongodb+srv://joshuaharrison_db_user:iLoveCS20@democluster.vzp3iw5.mongodb.net/?appName=demoCluster";

app.get('/', (req, res) => {
    res.render('home');
});

app.get('/process', async (req, res) => {
    const { searchTerm, searchType } = req.query;

    try {
        const client = await MongoClient.connect(uri);
        const db = client.db('Stock');
        const collection = db.collection('PublicCompanies');

        let query = {};
        if (searchType === 'company') {
            // Partial match for company name
            query = { name: { $regex: searchTerm, $options: 'i' } };
        } else {
            // Exact match for ticker symbol
            query = { ticker: searchTerm.toUpperCase() };
        }

        const results = await collection.find(query).toArray();

        console.log(`\nSearch Type: ${searchType}`);
        console.log(`Search Term: ${searchTerm}`);
        console.log('Results:');
        if (results.length === 0) {
            console.log('No results found.');
        } else {
            results.forEach(r => {
                console.log(`${r.name} (${r.ticker}): $${r.price}`);
            });
        }

        res.render('results', { results, searchTerm, searchType });
        client.close();
    } catch (err) {
        console.error(err);
        res.status(500).send("Error searching database");
    }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
    console.log(`Server running: http://localhost:${PORT}`);
});
