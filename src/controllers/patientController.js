const Patient = require('../models/Patient');

class PatientController {
    // Create new patient
    static async createPatient(req, res) {
        try {
            const requiredFields = ['first_name', 'last_name', 'date_of_birth', 'gender', 'phone'];
            const missingFields = requiredFields.filter(field => !req.body[field]);
            
            if (missingFields.length > 0) {
                return res.status(400).json({
                    success: false,
                    message: `Missing required fields: ${missingFields.join(', ')}`
                });
            }
            
            // Validate date format
            const dateRegex = /^\d{4}-\d{2}-\d{2}$/;
            if (!dateRegex.test(req.body.date_of_birth)) {
                return res.status(400).json({
                    success: false,
                    message: 'Date of birth must be in YYYY-MM-DD format'
                });
            }
            
            // Validate phone number (basic validation)
            if (req.body.phone.length < 10) {
                return res.status(400).json({
                    success: false,
                    message: 'Phone number must be at least 10 digits'
                });
            }
            
            const patient = await Patient.create(req.body);
            
            res.status(201).json({
                success: true,
                message: 'Patient created successfully',
                data: patient
            });
        } catch (error) {
            res.status(500).json({
                success: false,
                message: error.message
            });
        }
    }

    // Get patient by ID
    static async getPatient(req, res) {
        try {
            const patient = await Patient.findById(req.params.id);
            
            if (!patient) {
                return res.status(404).json({
                    success: false,
                    message: 'Patient not found'
                });
            }
            
            res.status(200).json({
                success: true,
                data: patient
            });
        } catch (error) {
            res.status(500).json({
                success: false,
                message: error.message
            });
        }
    }

    // Get all patients
    static async getPatients(req, res) {
        try {
            const page = parseInt(req.query.page) || 1;
            const limit = parseInt(req.query.limit) || 10;
            const search = req.query.search || '';
            
            if (page < 1 || limit < 1) {
                return res.status(400).json({
                    success: false,
                    message: 'Page and limit must be positive numbers'
                });
            }
            
            const result = await Patient.findAll(page, limit, search);
            
            res.status(200).json({
                success: true,
                ...result
            });
        } catch (error) {
            res.status(500).json({
                success: false,
                message: error.message
            });
        }
    }

    // Update patient
    static async updatePatient(req, res) {
        try {
            const updatedPatient = await Patient.update(req.params.id, req.body);
            
            res.status(200).json({
                success: true,
                message: 'Patient updated successfully',
                data: updatedPatient
            });
        } catch (error) {
            const statusCode = error.message === 'Patient not found' ? 404 : 500;
            res.status(statusCode).json({
                success: false,
                message: error.message
            });
        }
    }

    // Delete patient
    static async deletePatient(req, res) {
        try {
            await Patient.delete(req.params.id);
            
            res.status(200).json({
                success: true,
                message: 'Patient deleted successfully'
            });
        } catch (error) {
            const statusCode = error.message === 'Patient not found' ? 404 : 500;
            res.status(statusCode).json({
                success: false,
                message: error.message
            });
        }
    }

    // Search patients
    static async searchPatients(req, res) {
        try {
            const patients = await Patient.search(req.query);
            
            res.status(200).json({
                success: true,
                count: patients.length,
                data: patients
            });
        } catch (error) {
            res.status(500).json({
                success: false,
                message: error.message
            });
        }
    }

    // Get patient statistics
    static async getStatistics(req, res) {
        try {
            const stats = await Patient.getStatistics();
            
            res.status(200).json({
                success: true,
                data: stats
            });
        } catch (error) {
            res.status(500).json({
                success: false,
                message: error.message
            });
        }
    }
}

module.exports = PatientController;