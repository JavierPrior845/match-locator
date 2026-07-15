import dotenv from 'dotenv';
dotenv.config();

const API_KEY = process.env.FOOTBALL_API_KEY;
const url = 'https://v3.football.api-sports.io/fixtures?league=140&season=2023';

try {
  const response = await fetch(url, {
    headers: { 'x-apisports-key': API_KEY, 'accept': 'application/json' }
  });
  const data = await response.json();
  console.log("Response errors:", data.errors);
  console.log("Response results:", data.results);
  if (data.results > 0) {
    console.log("First match date:", data.response[0].fixture.date);
  }
} catch (e) {
  console.error(e);
}
