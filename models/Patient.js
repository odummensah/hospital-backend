const db = require('../config/database');

class Patient {
    // Create a new patient
    static async create(patientData) {
        try {
            const sql = `
                INSERT INTO hms_patients 
                (first_name, last_name, date_of_birth, gender, phone, email, 
                 address, emergency_contact, blood_group, medical_history, allergies) 
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            `;
            
            const [result] = await db.execute(sql, [
                patientData.first_name,
                patientData.last_name,
                patientData.date_of_birth,
                patientData.gender,
                patientData.phone,
                patientData.email,
                patientData.address || null,
                patientData.emergency_contact || null,
                patientData.blood_group || null,
                patientData.medical_history || null,
                patientData.allergies || null
            ]);
            
            return this.findById(result.insertId);
        } catch (error) {
            throw new Error(`Error creating patient: ${error.message}`);
        }
    }

    // Find patient by ID
    static async findById(patientId) {
        try {
            const sql = `SELECT * FROM hms_patients WHERE patient_id = ?`;
            const [rows] = await db.execute(sql, [patientId]);
            
            if (rows.length === 0) {
                return null;
            }
            
            // Format dates for better readability
            const patient = rows[0];
            if (patient.date_of_birth) {
                patient.date_of_birth = new Date(patient.date_of_birth).toISOString().split('T')[0];
            }
            
            return patient;
        } catch (error) {
            throw new Error(`Error finding patient: ${error.message}`);
        }
    }

    // Get all patients with pagination
    static async findAll(page = 1, limit = 10, search = '') {
        try {
            const offset = (page - 1) * limit;
            
            let sql = `SELECT * FROM hms_patients`;
            let countSql = `SELECT COUNT(*) as total FROM hms_patients`;
            const params = [];
            const countParams = [];
            
            if (search) {
                const searchTerm = `%${search}%`;
                sql += ` WHERE first_name LIKE ? OR last_name LIKE ? OR phone LIKE ? OR email LIKE ?`;
                countSql += ` WHERE first_name LIKE ? OR last_name LIKE ? OR phone LIKE ? OR email LIKE ?`;
                
                for (let i = 0; i < 4; i++) {
                    params.push(searchTerm);
                    countParams.push(searchTerm);
                }
            }
            
            sql += ` ORDER BY created_at DESC LIMIT ? OFFSET ?`;
            params.push(limit, offset);
            
            const [rows] = await db.execute(sql, params);
            const [countResult] = await db.execute(countSql, countParams);
            
            // Format dates
            rows.forEach(patient => {
                if (patient.date_of_birth) {
                    patient.date_of_birth = new Date(patient.date_of_birth).toISOString().split('T')[0];
                }
            });
            
            return {
                patients: rows,
                total: countResult[0].total,
                page: parseInt(page),
                limit: parseInt(limit),
                totalPages: Math.ceil(countResult[0].total / limit)
            };
        } catch (error) {
            throw new Error(`Error fetching patients: ${error.message}`);
        }
    }

    // Update patient
    static async update(patientId, patientData) {
        try {
            // First check if patient exists
            const existingPatient = await this.findById(patientId);
            if (!existingPatient) {
                throw new Error('Patient not found');
            }
            
            const sql = `
                UPDATE hms_patients 
                SET first_name = ?, last_name = ?, date_of_birth = ?, gender = ?, 
                    phone = ?, email = ?, address = ?, emergency_contact = ?, 
                    blood_group = ?, medical_history = ?, allergies = ?,
                    updated_at = CURRENT_TIMESTAMP
                WHERE patient_id = ?
            `;
            
            const [result] = await db.execute(sql, [
                patientData.first_name || existingPatient.first_name,
                patientData.last_name || existingPatient.last_name,
                patientData.date_of_birth || existingPatient.date_of_birth,
                patientData.gender || existingPatient.gender,
                patientData.phone || existingPatient.phone,
                patientData.email || existingPatient.email,
                patientData.address !== undefined ? patientData.address : existingPatient.address,
                patientData.emergency_contact !== undefined ? patientData.emergency_contact : existingPatient.emergency_contact,
                patientData.blood_group !== undefined ? patientData.blood_group : existingPatient.blood_group,
                patientData.medical_history !== undefined ? patientData.medical_history : existingPatient.medical_history,
                patientData.allergies !== undefined ? patientData.allergies : existingPatient.allergies,
                patientId
            ]);
            
            return await this.findById(patientId);
        } catch (error) {
            throw new Error(`Error updating patient: ${error.message}`);
        }
    }

    // Delete patient
    static async delete(patientId) {
        try {
            const sql = `DELETE FROM hms_patients WHERE patient_id = ?`;
            const [result] = await db.execute(sql, [patientId]);
            
            if (result.affectedRows === 0) {
                throw new Error('Patient not found');
            }
            
            return { message: 'Patient deleted successfully' };
        } catch (error) {
            throw new Error(`Error deleting patient: ${error.message}`);
        }
    }

    // Search patients by various criteria
    static async search(criteria) {
        try {
            let sql = `SELECT * FROM hms_patients WHERE 1=1`;
            const params = [];
            
            if (criteria.first_name) {
                sql += ` AND first_name LIKE ?`;
                params.push(`%${criteria.first_name}%`);
            }
            
            if (criteria.last_name) {
                sql += ` AND last_name LIKE ?`;
                params.push(`%${criteria.last_name}%`);
            }
            
            if (criteria.phone) {
                sql += ` AND phone LIKE ?`;
                params.push(`%${criteria.phone}%`);
            }
            
            if (criteria.gender) {
                sql += ` AND gender = ?`;
                params.push(criteria.gender);
            }
            
            if (criteria.blood_group) {
                sql += ` AND blood_group = ?`;
                params.push(criteria.blood_group);
            }
            
            sql += ` ORDER BY first_name, last_name`;
            
            const [rows] = await db.execute(sql, params);
            return rows;
        } catch (error) {
            throw new Error(`Error searching patients: ${error.message}`);
        }
    }

    // Get patient statistics
    static async getStatistics() {
        try {
            const sql = `
                SELECT 
                    COUNT(*) as total_patients,
                    COUNT(CASE WHEN gender = 'Male' THEN 1 END) as male_patients,
                    COUNT(CASE WHEN gender = 'Female' THEN 1 END) as female_patients,
                    COUNT(CASE WHEN gender = 'Other' THEN 1 END) as other_patients,
                    COUNT(CASE WHEN blood_group IS NOT NULL THEN 1 END) as patients_with_blood_group,
                    MIN(created_at) as first_registration,
                    MAX(created_at) as last_registration
                FROM hms_patients
            `;
            
            const [stats] = await db.execute(sql);
            
            // Get blood group distribution
            const bloodGroupSql = `
                SELECT blood_group, COUNT(*) as count 
                FROM hms_patients 
                WHERE blood_group IS NOT NULL 
                GROUP BY blood_group 
                ORDER BY count DESC
            `;
            
            const [bloodGroups] = await db.execute(bloodGroupSql);
            
            // Get monthly registrations for the last 6 months
            const monthlySql = `
                SELECT 
                    DATE_FORMAT(created_at, '%Y-%m') as month,
                    COUNT(*) as count
                FROM hms_patients
                WHERE created_at >= DATE_SUB(CURDATE(), INTERVAL 6 MONTH)
                GROUP BY DATE_FORMAT(created_at, '%Y-%m')
                ORDER BY month
            `;
            
            const [monthlyStats] = await db.execute(monthlySql);
            
            return {
                overall: stats[0],
                bloodGroups,
                monthlyRegistrations: monthlyStats
            };
        } catch (error) {
            throw new Error(`Error getting statistics: ${error.message}`);
        }
    }
}

module.exports = Patient;