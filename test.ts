require("dotenv").config()

const { encrypt, decrypt } = require("./src/server/utils/encryption")

const encrypted = encrypt("1234")
console.log("Encrypted:", encrypted)

const decrypted = decrypt(encrypted)
console.log("Decrypted:", decrypted)