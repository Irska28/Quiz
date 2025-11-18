require('dotenv').config();
const express = require('express');
const {supabase} = require('./database.js');
const cors = require('cors')
const app = express();
  
app.use(express.json());
app.use(cors())
app.use(express.static('dist'))

app.get('/topic', async (request, response)  => {
    const {data} = await supabase
    .from('questions')
    .select('topic', { distinct: true })

    const uniqueTopics = [...new Set(data.map(item => item.topic))];
    response.json(uniqueTopics);
    response.json(data)
})



app.get('/questions/:topic', async (request, response)  => {
    const topic = request.params.topic
    const {data} = await supabase
    .from('questions')
    .select('*')
    .eq('topic', topic)
    .limit(10)
    response.json(data)
})



app.post('/resultspost', async (req, res) => {
  try {
    const { username, topic, correct_count, time_seconds } = req.body;

    const { data, error } = await supabase
      .from('results')
      .insert([{
        username,
        topic,
        correct_count,
        time_seconds,
        created_at: new Date()
      }]);

    if (error) throw error;

    res.status(201).json({ message: "Result saved", data });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to save result" });
  }
});


app.get('/results', async (request, response) => {
    const {data} = await supabase
    .from ('results')
    .select('*')
    .order('correct_count', { ascending: false })
    .limit(10)
    response.json(data)
})



const port = process.env.PORT || 3000;
app.listen(port, () => {
  console.log(`Server running at http://localhost:${port}`);
});

