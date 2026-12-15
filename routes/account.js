
const express = require('express');
const bcrypt = require('bcryptjs');
const router = express.Router();

const users = require('../data/user');

// Display login page.
router.get('/login', (req, res) => {
    res.render('login', {
        title: 'Log in',
        error: ''
    });
});

// Process login.
router.post('/login', async (req, res) => {
    try {
        const email = (req.body.email || '').trim().toLowerCase();
        const password = req.body.password || '';

        const account = users.findByEmail(email);

        if (!account) {
            return res.status(401).render('login', {
                title: 'Log in',
                error: 'Email or password is incorrect.'
            });
        }

        const passwordMatches = await bcrypt.compare(
            password,
            account.password
        );

        if (!passwordMatches) {
            return res.status(401).render('login', {
                title: 'Log in',
                error: 'Email or password is incorrect.'
            });
        }

        req.session.userId = account.id;

        res.redirect(303, '/profile');
    } catch (error) {
        console.error(error);
        res.status(500).send('Something went wrong while logging in.');
    }
});

// Display registration page.
router.get('/register', (req, res) => {
    res.render('register', {
        title: 'Enroll at the Academy',
        error: ''
    });
});

// Process registration.
router.post('/register', async (req, res) => {
    try {
        const {
            wizardName,
            email,
            password,
            confirmPassword,
            school
        } = req.body;

        const name = (wizardName || '').trim();
        const normalizedEmail = (email || '').trim().toLowerCase();

        if (!name || !normalizedEmail || !password || !school) {
            return res.status(400).render('register', {
                title: 'Enroll at the Academy',
                error: 'Please complete all fields.'
            });
        }

        if (password !== confirmPassword) {
            return res.status(400).render('register', {
                title: 'Enroll at the Academy',
                error: 'Passwords do not match. Please try again.'
            });
        }

        if (users.findByEmail(normalizedEmail)) {
            return res.status(409).render('register', {
                title: 'Enroll at the Academy',
                error: 'An account with this email already exists.'
            });
        }

        const allowedSchools = [
            'Flame',
            'Frost',
            'Storm',
            'Nature',
            'Shadow'
        ];

        if (!allowedSchools.includes(school)) {
            return res.status(400).render('register', {
                title: 'Enroll at the Academy',
                error: 'Please choose a valid school.'
            });
        }

        const hashedPassword = await bcrypt.hash(password, 12);

        const account = users.createUser({
            name,
            email: normalizedEmail,
            password: hashedPassword,
            school
        });

        // Automatically log in the newly registered account.
        req.session.userId = account.id;

        res.redirect(303, '/profile');
    } catch (error) {
        console.error(error);
        res.status(500).send('Something went wrong while creating your account.');
    }
});

// Log out.
router.post('/logout', (req, res, next) => {
    req.session.destroy(error => {
        if (error) return next(error);

        res.clearCookie('connect.sid');
        res.redirect('/');
    });
});

module.exports = router;
