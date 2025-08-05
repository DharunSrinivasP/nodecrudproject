const express = require('express');
const router = express.Router();
const User = require('../models/users');
const multer = require('multer');
const fs = require('fs');

// Multer Configuration
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, './uploads');
  },
  filename: function (req, file, cb) {
    cb(null, file.fieldname + "_" + Date.now() + "_" + file.originalname);
  },
});
const upload = multer({ storage }).single('image');

// Home Page - List Users
router.get('/', async (req, res) => {
  try {
    const users = await User.find();

    // Move session message to res.locals
    // res.locals.message = req.session.message;
    // req.session.message = null;

    res.render('index', {
      title: 'Home Page',
      users,
    });
  } catch (err) {
    res.json({ message: err.message });
  }
});

// Show Add User Page
router.get('/add-user', (req, res) => {
  res.locals.message = req.session.message;
  req.session.message = null;

  res.render('addnewuser', {
    title: 'Add New User'
  });
});

// Add User Handler
router.post('/add-user', upload, async (req, res) => {
  try {
    if (!req.file) {
      req.session.message = {
        type: 'danger',
        message: 'Please upload an image!',
      };
      return res.redirect('/add-user');
    }

    const user = new User({
      name: req.body.name,
      email: req.body.email,
      phone: req.body.phone,
      image: req.file.filename,
    });

    await user.save();

    req.session.message = {
      type: 'success',
      message: 'User Added Successfully!',
    };

    res.redirect('/');
  } catch (err) {
    req.session.message = {
      type: 'danger',
      message: 'Error saving user: ' + err.message,
    };
    res.redirect('/');
  }
});

// Show Edit User Page
router.get('/updateusers/:id', async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) {
      req.session.message = {
        type: 'danger',
        message: 'User not found!',
      };
      return res.redirect('/');
    }

    res.locals.message = req.session.message;
    req.session.message = null;

    res.render('updateusers', {
      title: 'Edit User',
      user
    });
  } catch (err) {
    req.session.message = {
      type: 'danger',
      message: 'Error loading user: ' + err.message,
    };
    res.redirect('/');
  }
});

// Update User Handler
router.post('/update/:id', upload, async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) {
      req.session.message = {
        type: 'danger',
        message: 'User not found!',
      };
      return res.redirect('/');
    }

    let updatedData = {
      name: req.body.name,
      email: req.body.email,
      phone: req.body.phone,
    };

    if (req.file) {
      try {
        fs.unlinkSync('./uploads/' + user.image);
      } catch (err) {
        console.error("Old image delete failed:", err.message);
      }
      updatedData.image = req.file.filename;
    }

    await User.findByIdAndUpdate(req.params.id, updatedData);

    req.session.message = {
      type: 'success',
      message: 'User Updated Successfully!',
    };

    res.redirect('/');
  } catch (err) {
    req.session.message = {
      type: 'danger',
      message: 'Error updating user: ' + err.message,
    };
    res.redirect('/');
  }
});
router.get('/view/:id', async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) {
      req.session.message = {
        type: 'danger',
        message: 'User not found!',
      };
      return res.redirect('/');
    }

    res.locals.message = req.session.message;
    req.session.message = null;

    res.render('view', {
      title: 'View User',
      user
    });
  } catch (err) {
    req.session.message = {
      type: 'danger',
      message: 'Error loading user: ' + err.message,
    };
    res.redirect('/');
  }
});
// Delete User Handler
router.get('/delete/:id', async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) {
      req.session.message = {
        type: 'danger',
        message: 'User not found!',
      };
      return res.redirect('/');
    }

    // Delete image file if exists
    try {
      if (user.image && fs.existsSync('./uploads/' + user.image)) {
        fs.unlinkSync('./uploads/' + user.image);
      }
    } catch (err) {
      console.error("Image deletion failed:", err.message);
    }

    // Delete user from database
    await User.findByIdAndDelete(req.params.id);

    req.session.message = {
      type: 'success',
      message: 'User Deleted Successfully!',
    };

    res.redirect('/');
  } catch (err) {
    req.session.message = {
      type: 'danger',
      message: 'Error deleting user: ' + err.message,
    };
    res.redirect('/');
  }
});

// GET All Users (API for React)
router.get('/api/users', async (req, res) => {
  try {
    const users = await User.find();
    res.json({ success: true, users });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

module.exports = router;
