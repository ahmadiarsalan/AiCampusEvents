const app = require('./app');
const port = process.env.PORT || 5000;
app.listen(port, () => console.log(`Campus Events API listening on http://localhost:${port}`));
