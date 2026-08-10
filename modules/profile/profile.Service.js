const { ClientConfiguration, Staff } = require("../../models");


class ProfileService {

  static async getProfilesView(loginUserId) {
    const configuration = await ClientConfiguration.findOne({
      order: [["id", "DESC"]],
    });

    const getstaffprofile = await Staff.findByPk(loginUserId);

    return {
      configuration,
      getstaffprofile,
    };
  }



  static async updateProfile(data) {
    const configuration = await ClientConfiguration.findOne({
      order: [["id", "DESC"]],
    });

    if (!configuration) {
      throw new Error("Configuration not found");
    }

    await configuration.update({
      client_name: data.client_name,
      owner_name: data.owner_name,
      mobile_no_1: data.mobile_no_1,
      mobile_no_2: data.mobile_no_2,
      whatsapp_no: data.whatsapp_no,
      business_email: data.business_email,
      software_url: data.software_url,
      favicon_title: data.favicon_title,
      software_activation_date: data.software_activation_date,
      facebook_url: data.facebook_url,
      instagram_url: data.instagram_url,
      linkedin_url: data.linkedin_url,
      gst_number: data.gst_number,
      business_type: data.business_type,
      admin_username: data.admin_username,
      admin_password: data.admin_password,
      business_address: data.business_address,
    });
  }


  static async updateStaff(data) {
    const staffProfile = await Staff.findOne({
      order: [["id", "DESC"]],
    });

    if (!staffProfile) {
      throw new Error("Staff profile not found");
    }

    await staffProfile.update({
      first_name: data.first_name,
      middle_name: data.middle_name,
      last_name: data.last_name,
      employee_code: data.employee_code,
      email: data.email,
      phone_number: data.phone_number,
      date_of_birth: data.date_of_birth,
      gender: data.gender,
      nationality: data.nationality,
      marital_status: data.marital_status,

      department: data.department,
      role: data.role,
      designation: data.designation,
      employment_type: data.employment_type,
      joining_date: data.joining_date,
      employment_status: data.employment_status,
      salary: data.salary,

      experience_type: data.experience_type,
      total_experience: data.total_experience,
      previous_company: data.previous_company,

      address: data.address,

      emergency_contact_number: data.emergency_contact_number,
      emergency_contact_relation: data.emergency_contact_relation,

      pan_card: data.pan_card,
      aadhar_card: data.aadhar_card,
    });

    return staffProfile;
  }

}

module.exports = ProfileService;
