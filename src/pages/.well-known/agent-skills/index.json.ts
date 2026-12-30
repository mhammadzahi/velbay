import { skillDescription, skillDigest, skillName } from '@/lib/docs/skill';
import { json } from '@/lib/resources';

/** https://github.com/cloudflare/agent-skills-discovery-rfc */
export const GET = () => json({
  $schema: 'https://schemas.agentskills.io/discovery/0.2.0/schema.json',
  skills: [{ name: skillName, type: 'skill-md', description: skillDescription, url: `/.well-known/agent-skills/${skillName}/SKILL.md`, digest: skillDigest }],
});
