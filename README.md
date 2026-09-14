# Netflix Clone

A full-stack Netflix clone application featuring a Vanilla JavaScript frontend and an Express.js backend. The app integrates with the TMDB (The Movie Database) API to fetch and display movies and TV shows, and includes user authentication functionality.

## Features

- **Frontend**: Built with HTML, CSS, and Vanilla JavaScript.
- **Backend**: Node.js and Express.js RESTful API.
- **Authentication**: User registration and login using JWT (JSON Web Tokens) and bcrypt for password hashing.
- **Database**: Uses MongoDB by default, with a fallback to a local `data.json` file if MongoDB is not running (great for quick testing!).
- **Movie Data**: Proxies requests to the TMDB API to fetch trending movies, search results, and category-specific lists.

## Prerequisites

- [Node.js](https://nodejs.org/) (v14 or higher)
- [MongoDB](https://www.mongodb.com/) (Optional, falls back to local JSON if not available)
- TMDB API Key (You need to create an account at [The Movie Database](https://www.themoviedb.org/) and get an API key)

## Installation

1. Clone the repository:
   ```bash
   git clone <your-repository-url>
   cd netflix-clone
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Configure Environment Variables:
   Open the `.env` file in the root directory (or create one) and make sure you have the following variables set:
   ```env
   TMDB_API_KEY=your_tmdb_api_key_here
   MONGO_URI=mongodb://localhost:27017/netflix_clone
   JWT_SECRET=supersecretjwtkey_replace_me
   PORT=5001
   ```

## Running the Application

### Development Mode

To start the server using `nodemon` (which automatically restarts upon file changes):

```bash
npm run dev
```

### Production Mode

To start the server normally:

```bash
npm start
```

Once the server is running, you can access the application in your browser at `http://localhost:5001`.

## Project Structure

- `server/`: Contains the backend Express application (controllers, routes, models, etc.)
- `public/`: Contains the frontend static files (HTML, CSS, JS) served by the Express application.
- `.env`: Environment variables configuration file.
- `data.json`: Local JSON fallback database.
- `package.json`: Project dependencies and scripts.

## License

ISC License
