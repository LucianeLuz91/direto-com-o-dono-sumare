{anunciosVisiveis.map((item) => (
  <div key={item.id}>
    <h3>{item.titulo}</h3>
    <p>{item.bairro || item.cidade || 'Sumaré'}</p>
  </div>
))}
