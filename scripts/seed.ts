import 'dotenv/config'
import { db } from '../src/db'
import { admins } from '../src/db/schema'
import { hash } from 'bcryptjs'


async function main() {
const passwordHash = await hash('kolspace123', 10)
await db.insert(admins).values({
username: 'superadmin',
password: passwordHash,
email: 'admin@example.com',
fullName: 'Admin User',
role: 'super_admin',
isActive: true,
})
console.log('Seeded admin: superadmin / kolspace123')
}


main().catch((e) => {
console.error(e)
process.exit(1)
})