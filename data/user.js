
const users = [];

// Find an account using its email.
function findByEmail(email) {
    return users.find(
        user => user.email.toLowerCase() === email.toLowerCase()
    );
}

// Find an account using its ID.
function findById(id) {
    return users.find(user => user.id === Number(id));
}

// Create a new account.
function createUser({ name, email, password, school }) {
    const newUser = {
        id: users.length + 1,
        name,
        email: email.toLowerCase(),
        password,
        school,
        gems: 1000,
        inventory: [],
        wishlist: [],
        orderHistory: []
    };

    users.push(newUser);

    return newUser;
}

module.exports = {
    users,
    findByEmail,
    findById,
    createUser
};
