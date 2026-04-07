const Group = require('../models/Group');

// --- CREATE A GROUP ---
exports.createGroup = async (req, res) => {
    try {
        const newGroup = await Group.create({
            name: req.body.name,
            // The person creating the group automatically becomes an admin AND a member
            admins: [req.user._id], 
            members: [req.user._id] 
        });

        res.status(201).json({
            status: 'success',
            data: { group: newGroup }
        });
    } catch (err) {
        res.status(400).json({ status: 'fail', message: err.message });
    }
};

// --- GET ALL GROUPS ---
exports.getAllGroups = async (req, res) => {
    try {
        const groups = await Group.find()
            .populate('admins', 'username email')
            .populate('members', 'username email');

        res.status(200).json({
            status: 'success',
            results: groups.length,
            data: { groups }
        });
    } catch (err) {
        res.status(400).json({ status: 'fail', message: err.message });
    }
};

// --- ADD A MEMBER TO A GROUP ---
exports.addMember = async (req, res) => {
    try {
        const group = await Group.findById(req.params.id);
        
        if (!group) {
            return res.status(404).json({ message: 'Group not found' });
        }

        // SECURITY CHECK: Is the logged-in user an admin of THIS group? Or a super-admin?
        const isGroupAdmin = group.admins.includes(req.user._id);
        
        if (!isGroupAdmin && req.user.role !== 'super-admin') {
            return res.status(403).json({ message: 'Only group admins can add members!' });
        }

        const newMemberId = req.body.userId;

        // Prevent adding the same person twice
        if (group.members.includes(newMemberId)) {
            return res.status(400).json({ message: 'User is already a member of this group' });
        }

        group.members.push(newMemberId);
        await group.save();

        res.status(200).json({
            status: 'success',
            message: 'Member added successfully',
            data: { group }
        });
    } catch (err) {
        res.status(400).json({ status: 'fail', message: err.message });
    }
};