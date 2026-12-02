// The smallest useful Express server. Run: npm run dev  → http://localhost:3000/hello?name=Asha
import express from 'express';

const app = express();

app.get('/', (req, res) => res.send('Hello Express!'));
app.get('/hello', (req, res) => res.json({ message: `Hello, ${req.query.name ?? 'World'}!` }));

app.listen(3000, () => console.log('Listening on http://localhost:3000'));
