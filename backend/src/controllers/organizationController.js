const Organization = require('../models/Organization');

// @desc    Get complete organization structure
// @route   GET /api/organization
// @access  Private
const getOrganization = async (req, res) => {
    try {
        const structure = await Organization.find({}).populate('parentId', 'name position').sort({ level: 1 });
        res.json(structure);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Add new position to organization
// @route   POST /api/organization
// @access  Private
const addPosition = async (req, res) => {
    try {
        const { name, position, parentId, level, description } = req.body;

        const newPosition = await Organization.create({
            name,
            position,
            parentId: parentId || null,
            level,
            description
        });

        res.status(201).json(newPosition);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Update position info
// @route   PUT /api/organization/:id
// @access  Private
const updatePosition = async (req, res) => {
    try {
        const orgNode = await Organization.findById(req.params.id);

        if (orgNode) {
            orgNode.name = req.body.name || orgNode.name;
            orgNode.position = req.body.position || orgNode.position;
            orgNode.parentId = req.body.parentId !== undefined ? req.body.parentId : orgNode.parentId;
            orgNode.level = req.body.level || orgNode.level;
            orgNode.description = req.body.description || orgNode.description;

            const updatedNode = await orgNode.save();
            res.json(updatedNode);
        } else {
            res.status(404).json({ message: 'Position not found' });
        }
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Delete position
// @route   DELETE /api/organization/:id
// @access  Private
const deletePosition = async (req, res) => {
    try {
        const orgNode = await Organization.findById(req.params.id);

        if (orgNode) {
            // Optional: Handle child nodes by removing them or setting parentId to null
            await Organization.updateMany({ parentId: orgNode._id }, { parentId: null });
            await orgNode.deleteOne();
            res.json({ message: 'Position removed' });
        } else {
            res.status(404).json({ message: 'Position not found' });
        }
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

module.exports = {
    getOrganization,
    addPosition,
    updatePosition,
    deletePosition
};
