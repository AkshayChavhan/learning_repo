// tut02 — Reading config from environment variables (loaded with --env-file).
console.log('PORT     :', process.env.PORT);
console.log('APP_NAME :', process.env.APP_NAME);
console.log('API_KEY  :', process.env.API_KEY ? '***set***' : 'MISSING ⚠️');
console.log('typeof PORT:', typeof process.env.PORT); // env vars are ALWAYS strings
