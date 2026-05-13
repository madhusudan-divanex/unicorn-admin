import React, { useEffect, useState } from "react";
import { base_url } from "../../baseUrl";
import './footer.css'
import { toast } from "react-toastify";
const Frontend = () => {
    const token = JSON.parse(localStorage.getItem('token'));
    const [errors, setErrors] = useState({})
    const [data, setData] = useState({})
    const [formData, setFormData] = useState({
        copyright_text: "",
        policy: [{ text: "", content: "", url: "" }],
        social_media: [{ site: "", url: "" }],
        footer_app: [{ name: "", url: "" }],
        footer_link: [{ name: "", links: [{ link_name: "", link_route: "" }] }],
        footer_contact: [{ contact_heading: "", contact_number: "", contact_description: "", contact_address: "" }]
    });

    const handleChange = (section, index, field, value, subIndex = null) => {
        const updatedData = { ...formData };

        if (subIndex !== null) {
            updatedData[section][index][field][subIndex] = {
                ...updatedData[section][index][field][subIndex],
                ...value
            };
        } else if (Array.isArray(updatedData[section])) {
            updatedData[section][index] = {
                ...updatedData[section][index],
                [field]: value
            };
        } else {
            updatedData[section] = value;
        }

        setFormData(updatedData);
    };
    function validateFormData(formData) {
        const errors = {};

        // Validate copyright text
        if (!formData.copyright_text?.trim()) {
            errors.copyright_text = "Copyright text is required.";
        }

        // Validate policy
        formData.policy.forEach((item, index) => {
            if (!item.text?.trim() || !item.content?.trim() || !item.url?.trim()) {
                errors[`policy[${index}]`] = "All fields in policy must be filled.";
            }
        });

        // Validate social media
        formData.social_media.forEach((item, index) => {
            if (!item.site?.trim() || !item.url?.trim()) {
                errors[`social_media[${index}]`] = "Site and URL are required in social media.";
            }
        });

        // Validate footer app
        formData.footer_app.forEach((item, index) => {
            if (!item.name?.trim() || !item.url?.trim()) {
                errors[`footer_app[${index}]`] = "Image and name are required for footer app.";
            }
        });

        // Validate footer link
        formData.footer_link.forEach((item, i) => {
            if (!item.name?.trim()) {
                errors[`footer_link[${i}]`] = "Footer link name is required.";
            }
            item.links.forEach((link, j) => {
                if (!link.link_name?.trim() || !link.link_route?.trim()) {
                    errors[`footer_link[${i}].links[${j}]`] = "Link name and route are required.";
                }
            });
        });

        // Validate footer contact
        formData.footer_contact.forEach((item, index) => {
            if (
                !item.contact_heading?.trim() ||
                !item.contact_number?.trim() ||
                !item.contact_description?.trim() ||
                !item.contact_address?.trim()
            ) {
                errors[`footer_contact[${index}]`] = "All contact fields must be filled.";
            }
        });

        return errors;
    }
    const getFooter = async () => {


        try {
            // Replace with your backend API URL
            const response = await fetch(`${base_url}/get-footer`, {
                method: "get",
                headers: {
                    "Content-Type": "application/json",
                    'Token': token,
                }
            });

            const result = await response.json();
            if (result.success) {
                
                setData(result.data)
                toast.success("Footer data fetched successfully");
            } else {
                toast.error("Footer data not available");
            }
        } catch (err) {
            
            toast.error("An error occurred while submitting the form.");
        }
    };

    useEffect(() => {
        getFooter()
    }, [])
    useEffect(() => {
        if (data && Object.keys(data).length > 0) {
            setFormData({
                copyright_text: data.copyright_text || "",
                policy: data.policy || [{ text: "", content: "", url: "" }],
                social_media: data.social_media || [{ site: "", url: "" }],
                footer_app: data.footer_app || [{ name: "", url: "" }],
                footer_link: data.footer_link || [{ name: "", links: [{ link_name: "", link_route: "" }] }],
                footer_contact: data.footer_contact || [{
                    contact_heading: "",
                    contact_number: "",
                    contact_description: "",
                    contact_address: ""
                }]
            });
        }
    }, [data]);
    
    
    const handleSubmit = async (e) => {
        e.preventDefault();
        // const errors = validateFormData(formData);
        const validationErrors = validateFormData(formData);
        setErrors(validationErrors); // Update state for rendering errors

        if (Object.keys(validationErrors).length > 0) {
            return; // Prevent API call
        }


        try {
            // Replace with your backend API URL
            const response = await fetch(`${base_url}/update-footer`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    'Token': token,
                },
                body: JSON.stringify(formData)
            });

            const result = await response.json();
            if (result.success) {
                toast.success("Footer saved successfully");
            } else {
                toast.error("Failed to save footer");
            }
        } catch (err) {
            
            toast.error("An error occurred while submitting the form.");
        }
    };
    const handleAddField = (field) => {
        setFormData((prev) => ({
            ...prev,
            [field]: [...prev[field], getEmptyField(field)]
        }));
    };

    const getEmptyField = (field) => {
        switch (field) {
            case "policy":
                return { text: "", url: "" };
            case "social_media":
                return { site: "", url: "" };
            case "footer_app":
                return { url: "", name: "" };


            default:
                return {};
        }
    };
    const handleAddLink = (index) => {
        const updated = [...formData.footer_link];
        updated[index].links.push({ link_name: "", link_route: "" });
        setFormData({ ...formData, footer_link: updated });
    };

    const handleAddFooterLinkSection = () => {
        setFormData((prev) => ({
            ...prev,
            footer_link: [...prev.footer_link, { name: "", links: [{ link_name: "", link_route: "" }] }]
        }));
    };
    const handleRemoveLinkField = (section, index) => {
        const updated = [...formData[section]];
        updated.splice(index, 1);
        setFormData({ ...formData, [section]: updated });
    };
    const handleRemoveField = (section, index) => {
        const updated = [...formData[section]];
        updated.splice(index, 1);
        setFormData({ ...formData, [section]: updated });
    };


    return (
        <form onSubmit={handleSubmit}>
            <div className="card mt-4">
                <div className="card-header">

                    <h4 className="card-title mb-0">Copyright Text</h4>
                </div>


                <div className="d-flex justify-content-beteween">
                    <span>Copyright Text  : </span>

                    <input
                        type="text"
                        value={formData.copyright_text}
                        onChange={(e) => handleChange("copyright_text", null, null, e.target.value)}
                        className="form-control mb-3"
                        placeholder="©2025 TailoredJobz. All Rights Reserved."
                    />
                </div>
                {errors.copyright_text && <span className="text-danger">{errors.copyright_text}</span>}
            </div>
            <div className="card mt-4">
                <div className="card-header d-flex justify-content-between">

                    <h4 className="card-title mb-0">Policy</h4>
                    <button type="button" className="btn btn-sm btn-primary" onClick={() => handleAddField("policy")}>Add More Policy</button>

                </div>
                {formData.policy.map((item, index) => (
                    <div key={index} className="mb-2">
                        <div className="d-flex justify-content-between">
                            <span>Name  : </span>
                            <input
                                type="text"
                                placeholder="Terms Of Services"
                                className="form-control"
                                value={item.text}
                                onChange={(e) => handleChange("policy", index, "text", e.target.value)}
                            />
                        </div>
                        <div className="d-flex justify-content-between">
                            <span>Route  : </span>
                            <input
                                type="text"
                                placeholder="/terms"
                                className="form-control mt-1"
                                value={item.url}
                                onChange={(e) => handleChange("policy", index, "url", e.target.value)}
                            />
                        </div>
                        <div className="d-flex justify-content-between">
                            <span>Content  : </span>
                            <textarea

                                className="form-control mt-1"
                                placeholder="Content"
                                value={item.content}
                                onChange={(e) => handleChange("policy", index, "content", e.target.value)}></textarea>
                        </div>
                        {errors[`policy[${index}]`] && (
                            <span className="text-danger">{errors[`policy[${index}]`]}</span>
                        )}
                    </div>
                ))}

            </div>
            {/* <button type="button" className="btn btn-sm btn-primary" onClick={() => handleAddField("policy")}>Add More Policy</button> */}
            <div className="card mt-4">
                <div className="card-header d-flex justify-content-between">

                    <h4 className="card-title mb-0">Social Media</h4>
                    <button type="button" className="btn btn-sm btn-primary" onClick={() => handleAddField("social_media")}>Add More Social Media</button>

                </div>
                {formData.social_media.map((item, index) => (
                    <div key={index} className="mb-2">
                        {formData.social_media.length > 1 && (
                            <button
                                type="button"
                                className="btn-close position-absolute top-0 end-0 m-2"
                                aria-label="Close"
                                onClick={() => handleRemoveField("social_media", index)}
                            />
                        )}
                        <div className="d-flex justify-content-between">
                            <span>Handle  : </span>
                            <input
                                type="text"
                                placeholder="Linkedin"
                                className="form-control"
                                value={item.site}
                                onChange={(e) => handleChange("social_media", index, "site", e.target.value)}
                            />
                        </div>
                        <div className="d-flex justify-content-between">
                            <span>Url  : </span>
                            <input
                                type="text"
                                placeholder="URL"
                                className="form-control mt-1"
                                value={item.url}
                                onChange={(e) => handleChange("social_media", index, "url", e.target.value)}
                            />
                        </div>
                        {errors[`social_media[${index}]`] && (
                            <span className="text-danger">{errors[`social_media[${index}]`]}</span>
                        )}
                    </div>
                ))}

            </div>
            {/* <button type="button" className="btn btn-sm btn-primary" onClick={() => handleAddField("social_media")}>Add More Social Media</button> */}
            <div className="card mt-4">
                <div className="card-header d-flex justify-content-between">

                    <h4 className="card-title mb-0">Footer App</h4>
                    <button type="button" className="btn btn-sm btn-primary" onClick={() => handleAddField("footer_app")}>Add More App</button>

                </div>
                {formData.footer_app.map((item, index) => (
                    <div key={index} className="mb-2">
                        <div className="d-flex justify-content-between">
                            <span>Name  : </span>
                            <input
                                type="text"
                                placeholder="Play Store"
                                className="form-control"
                                value={item.name}
                                onChange={(e) => handleChange("footer_app", index, "name", e.target.value)}
                            />
                        </div>
                        <div className="d-flex justify-content-between">
                            <span>Url  : </span>
                            <input
                                type="text"
                                placeholder="play.google.com/store/apps"
                                className="form-control"
                                value={item.url}
                                onChange={(e) => handleChange("footer_app", index, "url", e.target.value)}
                            />
                        </div>

                        {errors[`footer_app[${index}]`] && (
                            <span className="text-danger">{errors[`footer_app[${index}]`]}</span>
                        )}
                    </div>
                ))}
                {/* <button type="button" className="btn btn-sm btn-primary" onClick={() => handleAddField("footer_app")}>Add More App</button> */}

            </div>

            {/* <button type="button" className="btn btn-sm btn-primary" onClick={handleAddFooterLinkSection}>
                 Add New Footer Link Section
            </button> */}
            <div className="card mt-4">
                <div className="card-header d-flex justify-content-between">

                    <h4 className="card-title mb-0">Footer Links</h4>
                    <button type="button" className="btn btn-sm btn-primary" onClick={handleAddFooterLinkSection}>
                        Add New Footer Link Section
                    </button>
                </div>
                {formData.footer_link.map((section, sectionIndex) => (
                    <div key={sectionIndex} className="mb-2">
                        {formData.footer_link.length > 1 && (
                            <button
                                type="button"
                                className="btn-close position-absolute top-0 end-0 m-2"
                                aria-label="Close"
                                onClick={() => handleRemoveLinkField("footer_link", sectionIndex)}
                            />
                        )}
                        <div className="d-flex justify-content-between">
                            <span>Link Heading  : </span>
                            <input
                                type="text"
                                placeholder="Quick Links"
                                value={section.name}
                                className="form-control"
                                onChange={(e) => {
                                    const updated = [...formData.footer_link];
                                    updated[sectionIndex].name = e.target.value;
                                    setFormData({ ...formData, footer_link: updated });
                                }}
                            />
                        </div>
                        {section.links.map((link, linkIndex) => (
                            <div key={linkIndex}>
                                <div className="d-flex justify-content-between">
                                    <span>Name  : </span>
                                    <input
                                        type="text"
                                        placeholder="Home"
                                        value={link.link_name}
                                        className="form-control"
                                        onChange={(e) => {
                                            const updated = [...formData.footer_link];
                                            updated[sectionIndex].links[linkIndex].link_name = e.target.value;
                                            setFormData({ ...formData, footer_link: updated });
                                        }}
                                    />
                                </div>
                                <div className="d-flex justify-content-between">
                                    <span>Route  : </span>
                                    <input
                                        type="text"
                                        placeholder="/home"
                                        className="form-control"
                                        value={link.link_route}
                                        onChange={(e) => {
                                            const updated = [...formData.footer_link];
                                            updated[sectionIndex].links[linkIndex].link_route = e.target.value;
                                            setFormData({ ...formData, footer_link: updated });
                                        }}
                                    />
                                </div>
                                {errors[`footer_link[${linkIndex}]`] && (
                                    <span className="text-danger">{errors[`footer_link[${linkIndex}]`]}</span>
                                )}
                            </div>
                        ))}


                    </div>
                ))}

            </div>
            <div className="card mt-4">
                <div className="card-header">

                    <h4 className="card-title mb-0">Footer Contact</h4>
                </div>
                {formData.footer_contact.map((item, index) => (
                    <div key={index} className="mb-2">
                        <div className="d-flex jjustify-content-between">
                            <span>Heading  : </span>
                            <input
                                type="text"
                                placeholder="Need help? 24/7"
                                className="form-control"
                                value={item.contact_heading}
                                onChange={(e) => handleChange("footer_contact", index, "contact_heading", e.target.value)}
                            />
                        </div>
                        <div className="d-flex justify-content-between">
                            <span>Phone  : </span>
                            <input
                                type="text"
                                placeholder="001-1234-88888"
                                className="form-control mt-1"
                                value={item.contact_number}
                                onChange={(e) => handleChange("footer_contact", index, "contact_number", e.target.value)}
                            />
                        </div>
                        <div className="d-flex justify-content-between">
                            <span>Short Description  : </span>
                            <input
                                type="text"
                                placeholder="Job Searching Just Got Easy. Use TailoredJobz to run a hiring site and earn money in the process!"
                                className="form-control mt-1"
                                value={item.contact_description}
                                onChange={(e) => handleChange("footer_contact", index, "contact_description", e.target.value)}
                            />
                        </div>
                        <div className="d-flex justify-content-between">
                            <span>Address  : </span>
                            <input
                                type="text"
                                placeholder="101 E 129th St, East Chicago, IN 46312, US"
                                className="form-control mt-1"
                                value={item.contact_address}
                                onChange={(e) => handleChange("footer_contact", index, "contact_address", e.target.value)}
                            />
                        </div>
                        {errors[`footer_contact[${index}]`] && (
                            <span className="text-danger">{errors[`footer_contact[${index}]`]}</span>
                        )}
                    </div>
                ))}

            </div>

            <button type="submit" className="btn btn-primary mt-3">Submit</button>
        </form>
    );
};

export default Frontend;
