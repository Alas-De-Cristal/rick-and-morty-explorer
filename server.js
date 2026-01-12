const express = require('express');
const fetch = require('node-fetch');

const app = express();

app.use(express.urlencoded({ extended: true }));
app.use(express.static('public'));

app.post('/buscar', async (req, res) => {
    const { nombre, estado, genero } = req.body;

    let url = `https://rickandmortyapi.com/api/character/?name=${nombre}`;
    if (estado) url += `&status=${estado}`;
    if (genero) url += `&gender=${genero}`;

    try {
        const response = await fetch(url);
        if (!response.ok) throw new Error('No se encontraron resultados');

        const data = await response.json();

        let html = `
<!DOCTYPE html>
<html lang="es">
<head>
<meta charset="UTF-8">
<title>Resultados - Rick and Morty Explorer</title>
<link rel="stylesheet" href="/style.css">
</head>
<body>

<header class="header">
    <h1>Rick and Morty Explorer</h1>
    <a class="back-link" href="/">⬅ Volver</a>
</header>

<div class="result-box">
    Se encontraron <strong>${data.results.length}</strong> personajes
</div>

<h2>Tarjetas</h2>
<div class="cards">
`;

        data.results.forEach(p => {
            let estadoClase = p.status.toLowerCase();

            html += `
<div class="card">
    <img src="${p.image}" alt="${p.name}">
    <h3>${p.name}</h3>
    <span class="status ${estadoClase}">${p.status}</span>
    <p><strong>Especie:</strong> ${p.species}</p>
    <p><strong>Origen:</strong> ${p.origin.name}</p>
</div>
`;
        });

        html += `
</div>

<h2>Tabla de personajes</h2>
<table>
<tr>
    <th>Nombre</th>
    <th>Estado</th>
    <th>Género</th>
    <th>Origen</th>
</tr>
`;

        data.results.forEach(p => {
            html += `
<tr>
    <td>${p.name}</td>
    <td>${p.status}</td>
    <td>${p.gender}</td>
    <td>${p.origin.name}</td>
</tr>
`;
        });

        html += `
</table>

<h2>Lista de personajes</h2>
<ul>
`;

        data.results.forEach(p => {
            html += `<li>${p.name} – ${p.species} – ${p.status}</li>`;
        });

        html += `
</ul>

<footer class="footer">
    <p>Datos obtenidos desde la Rick and Morty API</p>
</footer>

</body>
</html>
`;

        res.send(html);

    } catch (error) {
        res.send(`
<h2>Error</h2>
<p>${error.message}</p>
<a href="/">Volver</a>
`);
    }
});

app.listen(3000, () => {
    console.log('Servidor en http://localhost:3000');
});
