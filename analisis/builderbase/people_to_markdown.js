// Step 11: turn the saved teams/participants JSON (argv[2]) into a Markdown list (argv[3]).
const fs = require('fs')
const dir = process.argv[2], out = process.argv[3]
const teams = JSON.parse(fs.readFileSync(dir + '/teams.json', 'utf8'))
const people = JSON.parse(fs.readFileSync(dir + '/participants.json', 'utf8'))
const clean = s => (s || '').replace(/\s+/g, ' ').replace(/\|/g, '/').trim()
const skills = s => s && typeof s === 'object' ? Object.entries(s).map(([k, v]) => v && v.proficiency_level ? `${k} (${v.proficiency_level}/5)` : k).join(', ') : ''
const links = p => [p.linkedin_url && `[LinkedIn](${p.linkedin_url})`, p.github_url && `[GitHub](${p.github_url})`, p.twitter_url && `[X](${p.twitter_url})`].filter(Boolean).join(' · ')
const line = (p, role) => `- **${clean(p.name)}**${role ? ` (${role})` : ''}${links(p) ? ' — ' + links(p) : ''}${skills(p.skills) ? `\n  - Temas: ${skills(p.skills)}` : ''}${clean(p.bio) ? `\n  - ${clean(p.bio)}` : ''}`
const inTeam = new Set()
let md = `# Equipos y participantes\n\nSacado de BuilderBase › My team el 11/12/2026 a las 20:36 (lo que cada persona escribió en su perfil; se ve con cualquier cuenta de participante). ${teams.length} equipos y ${people.length} personas registradas. Cambia durante la noche: es una foto.\n\n## Equipos\n`
for (const t of teams) {
  md += `\n### ${clean(t.name)} — ${t.current_members} de ${t.max_members}${t.available_slots ? `, ${t.available_slots} hueco(s)` : ', completo'}\n`
  if (clean(t.problem)) md += `\nProblema que dicen atacar: ${clean(t.problem)}\n`
  md += '\n'
  for (const m of t.members || []) { inTeam.add(m.id); md += line(m, m.id === t.leader_id ? 'líder' : '') + '\n' }
}
const free = people.filter(p => !p.has_team && !inTeam.has(p.id))
md += `\n## Sin equipo a esa hora (${free.length})\n\n` + free.map(p => line(p)).join('\n') + '\n'
const rest = people.filter(p => p.has_team && !inTeam.has(p.id))
if (rest.length) md += `\n## Con equipo según su ficha, pero no listados en ninguno (${rest.length})\n\n` + rest.map(p => line(p)).join('\n') + '\n'
fs.writeFileSync(out, md)
console.log('written', out, 'bytes', md.length, '| teams', teams.length, '| in teams', inTeam.size, '| free', free.length, '| rest', rest.length)
console.log('sample skills raw:', JSON.stringify((people.find(p => p.skills && p.skills.length) || {}).skills))
