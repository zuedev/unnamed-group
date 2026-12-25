const redirect = (source, destination) => ({ source, destination, permanent: false })

export default {
  outputFileTracingIncludes: { '/handbook/**': ['./content/handbook/**'] },
  redirects: () => [
    redirect('/discord', 'https://discord.gg/unnamed'),
    redirect('/docs', '/handbook'),
    redirect('/login', '/manager'),
    redirect('/database', 'https://db.174bg.net'),
    redirect('/db', 'https://db.174bg.net'),
  ],
  output: "standalone",
}
