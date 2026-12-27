import { post, paths, ApiError } from './api'

// Backend contract:  POST /chat { question, sessionId?, language }
//                    -> { success, answer, sessionId, sources: [{ type, title, slug? }] }
// The server creates the sessionId on the first message. Send it back to enable follow-up questions.

function toResult(d) {
  const answer = typeof d.answer === 'string' ? d.answer.trim() : ''
  if (!answer) throw new ApiError('The assistant sent an empty response. Try rephrasing your question.')
  return { answer, sessionId: d.sessionId, sources: Array.isArray(d.sources) ? d.sources : [] }
}

const withSession = (sessionId) => (sessionId ? { sessionId } : {})

export async function sendChatMessage(message, { sessionId, language = 'en', signal } = {}) {
  return toResult(await post(paths.chat, { question: message, ...withSession(sessionId), language }, signal))
}

export async function getRecruiterOverview({ sessionId, language = 'en', signal } = {}) {
  return toResult(await post(paths.recruiter, { ...withSession(sessionId), language }, signal))
}

export async function recommendProjects(interests, { sessionId, language = 'en', signal } = {}) {
  return toResult(await post(paths.recommend, { interests, ...withSession(sessionId), language }, signal))
}

// slug is the project's id on the site (e.g. "chainsetu")
export async function explainProject(slug, { language = 'en', signal } = {}) {
  return toResult(await post(`${paths.project}/${encodeURIComponent(slug)}`, { language }, signal))
}
