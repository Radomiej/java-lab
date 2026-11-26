import { getTutorConfig } from '../../server/tutor.js';

export default async function handler(request, response) {
  response.setHeader('Cache-Control', 'no-store');
  if (request.method !== 'GET') {
    response.setHeader('Allow', 'GET');
    return response.status(405).json({ message: 'Użyj metody GET.' });
  }
  return response.status(200).json(getTutorConfig());
}
