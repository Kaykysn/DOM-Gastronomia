import express from 'express';
import qs from 'qs';

const app = express();
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.post('/echo', (req, res) => {
  res.json({ ok: true, body: req.body, query: req.query });
});

app.get('/echo', (req, res) => {
  res.json({ ok: true, query: req.query });
});

app.get('/qs-check', (_req, res) => {
  const parsed = qs.parse('a=1&b[0]=x&b[1]=y&c[d][e]=z');
  res.json({ ok: true, parsed });
});

const server = app.listen(0, async () => {
  const port = server.address().port;
  const base = `http://127.0.0.1:${port}`;

  const cases = [
    { method: 'GET', path: '/echo?foo=bar&list[]=1&list[]=2&nested[a][b]=c' },
    { method: 'POST', path: '/echo', body: { hello: 'world', list: [1, 2, 3], nested: { a: 1 } } },
    { method: 'POST', path: '/echo', form: 'a=1&b%5B%5D=2&b%5B%5D=3' },
  ];

  for (const c of cases) {
    const init = { method: c.method };
    if (c.body) {
      init.headers = { 'content-type': 'application/json' };
      init.body = JSON.stringify(c.body);
    } else if (c.form) {
      init.headers = { 'content-type': 'application/x-www-form-urlencoded' };
      init.body = c.form;
    }
    const r = await fetch(base + c.path, init);
    const data = await r.json();
    console.log(c.method, c.path, '->', r.status, JSON.stringify(data));
  }

  const r = await fetch(base + '/qs-check');
  console.log('/qs-check ->', r.status, await r.text());
  server.close();
});
