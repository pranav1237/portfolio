export default async function handler(req, res) {
  if (req.method !== 'GET') return res.status(405).json({ error: 'Method not allowed' });
  const forceRefresh = req.query?.refresh === 'true';
  res.setHeader('Cache-Control', forceRefresh ? 'no-store' : 's-maxage=3600, stale-while-revalidate=600');
  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 8000);
    let response;
    let profileResponse;
    try {
      const headers = { Accept: 'application/vnd.github+json', 'X-GitHub-Api-Version': '2022-11-28' };
      if (process.env.GITHUB_TOKEN) headers.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`;
      [response, profileResponse] = await Promise.all([
        fetch('https://api.github.com/users/pranav1237/repos?per_page=100&sort=updated&type=owner', {
          signal: controller.signal,
          headers
        }),
        fetch('https://api.github.com/users/pranav1237', {
          signal: controller.signal,
          headers
        })
      ]);
    } finally {
      clearTimeout(timeout);
    }
    if (!response.ok) throw new Error('GitHub API returned ' + response.status);
    const repositories = await response.json();
    const profileData = profileResponse?.ok ? await profileResponse.json() : null;
    const profile = profileData ? {
      login: profileData.login,
      name: profileData.name,
      avatarUrl: profileData.avatar_url,
      htmlUrl: profileData.html_url,
      bio: profileData.bio,
      publicRepos: profileData.public_repos,
      followers: profileData.followers,
      following: profileData.following
    } : null;
    const inferCategory = (topics = [], language = '', name = '') => {
      const tags = topics.map(topic => topic.toLowerCase());
      const text = `${tags.join(' ')} ${name}`.toLowerCase();
      if (tags.some(tag => ['recommender', 'recommendation', 'recommendation-system'].includes(tag)) || /recommend/.test(text)) return 'RECOMMENDER';
      if (tags.some(tag => ['agentic-ai', 'llm', 'langchain', 'langgraph', 'ai'].includes(tag)) || /agent|llm|artificial.?intelligence/.test(text)) return 'AI';
      if (tags.some(tag => ['machine-learning', 'ml', 'deep-learning', 'opencv'].includes(tag)) || /machine.?learning|deep.?learning|cnn|classification|fraud/.test(text)) return 'ML';
      if (['TypeScript', 'JavaScript', 'HTML', 'CSS'].includes(language)) return 'FULL STACK';
      return 'AI';
    };
    const items = repositories
      .filter(repo => !repo.fork && !repo.archived && repo.size > 0)
      .sort((a, b) => {
        const aFeatured = (a.topics || []).some(topic => ['featured', 'portfolio'].includes(topic.toLowerCase())) ? 1 : 0;
        const bFeatured = (b.topics || []).some(topic => ['featured', 'portfolio'].includes(topic.toLowerCase())) ? 1 : 0;
        if (aFeatured !== bFeatured) return bFeatured - aFeatured;
        return new Date(b.pushed_at || b.updated_at) - new Date(a.pushed_at || a.updated_at);
      })
      .map(repo => ({
        id: repo.id,
        name: repo.name,
        title: repo.name.replace(/[-_]+/g, ' ').replace(/\b\w/g, letter => letter.toUpperCase()),
        description: repo.description || 'Explore the source code and project details on GitHub.',
        url: repo.html_url,
        language: repo.language || 'SOFTWARE',
        topics: repo.topics || [],
        category: inferCategory(repo.topics || [], repo.language || '', repo.name),
        stars: repo.stargazers_count,
        forks: repo.forks_count,
        updatedAt: repo.pushed_at || repo.updated_at,
        homepage: repo.homepage || null
      }));
    return res.status(200).json({ items, profile, updatedAt: new Date().toISOString(), source: 'github' });
  } catch (error) {
    console.error('GitHub projects sync failed:', error);
    return res.status(502).json({ error: 'Unable to sync GitHub projects right now.' });
  }
}
