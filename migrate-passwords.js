const mongoose = require("mongoose");
const bcrypt = require("bcrypt");

const saltRounds = 10;

// Connect to MongoDB
mongoose.connect("mongodb://localhost:27017/Store");

// Define schemas (same as in server.js)
const Userschema = {
    Firstname: String,
    Lastname: String,
    Gender: String,
    Email: String,
    Phonenumber: Number,
    Address: String,
    Password: String,
    Status: Boolean,
    Favourites: [{
        Bookname: String,
        Bookid: mongoose.Schema.Types.ObjectId
    }]
};

const Adminschema = {
    Firstname: String,
    Lastname: String,
    Gender: String,
    Email: String,
    Phonenumber: Number,
    Address: String,
    Password: String
};

const User = mongoose.model("User", Userschema);
const Admin = mongoose.model("Admin", Adminschema);

async function migratePasswords() {
    try {
        console.log("Starting password migration...");
        
        // Migrate User passwords
        const users = await User.find({});
        console.log(`Found ${users.length} users to check`);
        
        let usersMigrated = 0;
        for (const user of users) {
            // Check if password is already hashed (bcrypt hashes start with $2b$)
            if (!user.Password.startsWith('$2b$')) {
                const hashedPassword = await bcrypt.hash(user.Password, saltRounds);
                await User.updateOne(
                    { _id: user._id },
                    { $set: { Password: hashedPassword } }
                );
                console.log(`Migrated password for user: ${user.Email}`);
                usersMigrated++;
            }
        }
        console.log(`Migrated ${usersMigrated} user passwords`);
        
        // Migrate Admin passwords
        const admins = await Admin.find({});
        console.log(`Found ${admins.length} admins to check`);
        
        let adminsMigrated = 0;
        for (const admin of admins) {
            // Check if password is already hashed
            if (!admin.Password.startsWith('$2b$')) {
                const hashedPassword = await bcrypt.hash(admin.Password, saltRounds);
                await Admin.updateOne(
                    { _id: admin._id },
                    { $set: { Password: hashedPassword } }
                );
                console.log(`Migrated password for admin: ${admin.Email}`);
                adminsMigrated++;
            }
        }
        console.log(`Migrated ${adminsMigrated} admin passwords`);
        
        console.log("\n✅ Password migration completed successfully!");
        console.log(`Total: ${usersMigrated + adminsMigrated} passwords migrated`);
        
    } catch (error) {
        console.error("❌ Error during migration:", error);
    } finally {
        mongoose.connection.close();
    }
}

// Run the migration
migratePasswords();