import React, { useState, useRef } from "react";
import html2pdf from "html2pdf.js";
import { saveAs } from "file-saver";
import * as docx from "docx";
import RahulImage from "../assets/Rahul.jpg";
import RahulPDF1 from "../assets/RahulPDF2.pdf";
import RahulPDF2 from "../assets/Rahulpdf.pdf";

const ResumeBuilder = () => {
  // State management
  const [resumeData, setResumeData] = useState({
    personalInfo: {
      fullName: "",
      jobTitle: "",
      email: "",
      phone: "",
      location: "",
      website: "",
      summary: "",
      image: null,
      imagePosition: "none",
      imageSize: 100,
      imageRadius: 50,
    },
    education: [],
    experience: [],
    skills: {
      technical: "",
      soft: "",
      languages: "",
      certifications: "",
    },
    projects: [],
  });

  const [activeTab, setActiveTab] = useState("personal");
  const [isGeneratingPDF, setIsGeneratingPDF] = useState(false);
  const [pdfQuality, setPdfQuality] = useState("high");
  const [colorTheme, setColorTheme] = useState("blue");
  const [fontFamily, setFontFamily] = useState("inter");
  const [textSize, setTextSize] = useState("medium");
  const [pageLayout, setPageLayout] = useState("single");
  const [showIcons, setShowIcons] = useState(true);
  const [columnLayout, setColumnLayout] = useState("single");
  const resumeRef = useRef(null);

  // Color themes
  const colorThemes = {
    blue: {
      primary: "#2c5282",
      secondary: "#3182ce",
      accent: "#38a169",
      text: "#1a202c",
    },
    green: {
      primary: "#276749",
      secondary: "#38a169",
      accent: "#319795",
      text: "#1a202c",
    },
    purple: {
      primary: "#553c9a",
      secondary: "#805ad5",
      accent: "#d53f8c",
      text: "#1a202c",
    },
    dark: {
      primary: "#2d3748",
      secondary: "#4a5568",
      accent: "#718096",
      text: "#f7fafc",
      background: "#1a202c",
    },
    red: {
      primary: "#c53030",
      secondary: "#e53e3e",
      accent: "#f56565",
      text: "#1a202c",
    },
  };

  // Font options
  const fontOptions = {
    inter: "'Inter', sans-serif",
    roboto: "'Roboto', sans-serif",
    opensans: "'Open Sans', sans-serif",
    lato: "'Lato', sans-serif",
    georgia: "Georgia, serif",
    courier: "'Courier New', monospace",
  };

  // Text size options
  const textSizes = {
    small: {
      name: "20px",
      title: "16px",
      section: "14px",
      body: "12px",
    },
    medium: {
      name: "24px",
      title: "18px",
      section: "16px",
      body: "14px",
    },
    large: {
      name: "28px",
      title: "22px",
      section: "18px",
      body: "16px",
    },
  };

  // Handle input changes
  const handleInputChange = (section, field, value) => {
    setResumeData((prev) => ({
      ...prev,
      [section]: {
        ...prev[section],
        [field]: value,
      },
    }));
  };

  // Handle array section changes
  const handleArrayChange = (section, index, field, value) => {
    setResumeData((prev) => {
      const newArray = [...prev[section]];
      newArray[index] = {
        ...newArray[index],
        [field]: value,
      };
      return {
        ...prev,
        [section]: newArray,
      };
    });
  };

  // Add new item to array sections
  const addItem = (section) => {
    setResumeData((prev) => ({
      ...prev,
      [section]: [
        ...prev[section],
        section === "education"
          ? {
              school: "",
              degree: "",
              duration: "",
              location: "",
              description: "",
            }
          : section === "experience"
          ? {
              company: "",
              position: "",
              duration: "",
              location: "",
              description: "",
            }
          : { name: "", tech: "", url: "", description: "" },
      ],
    }));
  };

  // Remove item from array sections
  const removeItem = (section, index) => {
    setResumeData((prev) => ({
      ...prev,
      [section]: prev[section].filter((_, i) => i !== index),
    }));
  };

  // Handle skills changes
  const handleSkillsChange = (field, value) => {
    setResumeData((prev) => ({
      ...prev,
      skills: {
        ...prev.skills,
        [field]: value,
      },
    }));
  };

  // Handle image upload
  const handleImageUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        setResumeData((prev) => ({
          ...prev,
          personalInfo: {
            ...prev.personalInfo,
            image: event.target.result,
          },
        }));
      };
      reader.readAsDataURL(file);
    }
  };

  // Handle image removal
  const handleImageRemove = () => {
    setResumeData((prev) => ({
      ...prev,
      personalInfo: {
        ...prev.personalInfo,
        image: null,
        imagePosition: "none",
      },
    }));
  };

  // Enhanced PDF download function with HD options
  const downloadPDF = () => {
    setIsGeneratingPDF(true);

    const element = resumeRef.current;

    // Quality settings based on selection
    const qualitySettings = {
      standard: { scale: 2, quality: 0.92 },
      high: { scale: 3, quality: 0.96 },
      ultra: { scale: 4, quality: 0.98 },
    };

    const { scale, quality } = qualitySettings[pdfQuality];

    const opt = {
      margin: [5, 5, 5, 5],
      filename: `${resumeData.personalInfo.fullName || "resume"}.pdf`,
      image: {
        type: "jpeg",
        quality: quality,
      },
      html2canvas: {
        scale: scale,
        useCORS: true,
        logging: false,
        backgroundColor: "#FFFFFF",
        onclone: function (clonedDoc) {
          const textElements = clonedDoc.querySelectorAll(
            "h1, h2, h3, h4, h5, p, span, li, div"
          );
          textElements.forEach((el) => {
            el.style.fontWeight = "normal";
            el.style.boxSizing = "border-box";
            el.style.letterSpacing = "0.3px";
          });
        },
      },
      jsPDF: {
        unit: "mm",
        format: "a4",
        orientation: pageLayout === "single" ? "portrait" : "landscape",
        compress: true,
      },
      pagebreak: {
        mode: ["avoid-all", "css", "legacy"],
        avoid: [".resume-section", ".experience-item", ".education-item"],
      },
      enableLinks: true,
    };

    html2pdf()
      .set(opt)
      .from(element)
      .outputPdf("blob")
      .then((pdfBlob) => {
        const url = URL.createObjectURL(pdfBlob);
        const link = document.createElement("a");
        link.href = url;
        link.download = `${resumeData.personalInfo.fullName || "resume"}.pdf`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(url);

        setIsGeneratingPDF(false);
      })
      .catch((error) => {
        console.error("PDF generation error:", error);
        setIsGeneratingPDF(false);
      });
  };

  // Download as Word document
  const downloadWord = async () => {
    try {
      const {
        Document,
        Paragraph,
        TextRun,
        HeadingLevel,
        AlignmentType,
        ExternalHyperlink,
        BorderStyle,
        Table,
        TableRow,
        TableCell,
        WidthType,
      } = docx;

      const doc = new Document({
        title: `${resumeData.personalInfo.fullName || "Resume"}`,
        description: "Generated by Resume Builder",
      });

      // Add personal info section
      const personalSectionChildren = [];

      // Add name
      if (resumeData.personalInfo.fullName) {
        personalSectionChildren.push(
          new Paragraph({
            text: resumeData.personalInfo.fullName,
            heading: HeadingLevel.TITLE,
            alignment: AlignmentType.CENTER,
            spacing: { after: 200 },
          })
        );
      }

      // Add job title
      if (resumeData.personalInfo.jobTitle) {
        personalSectionChildren.push(
          new Paragraph({
            text: resumeData.personalInfo.jobTitle,
            alignment: AlignmentType.CENTER,
            spacing: { after: 200 },
          })
        );
      }

      // Add contact info in a table
      const contactInfo = [];
      if (resumeData.personalInfo.email)
        contactInfo.push(resumeData.personalInfo.email);
      if (resumeData.personalInfo.phone)
        contactInfo.push(resumeData.personalInfo.phone);
      if (resumeData.personalInfo.location)
        contactInfo.push(resumeData.personalInfo.location);
      if (resumeData.personalInfo.website)
        contactInfo.push(resumeData.personalInfo.website);

      if (contactInfo.length > 0) {
        const contactTable = new Table({
          width: { size: 100, type: WidthType.PERCENTAGE },
          borders: {
            top: { style: BorderStyle.NONE },
            bottom: { style: BorderStyle.NONE },
            left: { style: BorderStyle.NONE },
            right: { style: BorderStyle.NONE },
          },
          rows: [
            new TableRow({
              children: contactInfo.map(
                (info) =>
                  new TableCell({
                    children: [
                      new Paragraph({
                        text: info,
                        alignment: AlignmentType.CENTER,
                      }),
                    ],
                    shading: { fill: "FFFFFF" },
                    margins: { top: 100, bottom: 100, left: 50, right: 50 },
                  })
              ),
            }),
          ],
        });

        personalSectionChildren.push(contactTable);
        personalSectionChildren.push(
          new Paragraph({ text: "", spacing: { after: 200 } })
        );
      }

      // Add summary
      if (resumeData.personalInfo.summary) {
        personalSectionChildren.push(
          new Paragraph({
            text: "Professional Summary",
            heading: HeadingLevel.HEADING_1,
            spacing: { before: 400, after: 200 },
          })
        );

        // Split summary into paragraphs based on line breaks
        const summaryParagraphs = resumeData.personalInfo.summary
          .split("\n")
          .filter((p) => p.trim() !== "");
        summaryParagraphs.forEach((paragraph) => {
          personalSectionChildren.push(
            new Paragraph({
              text: paragraph,
              spacing: { after: 100 },
            })
          );
        });
      }

      // Add the personal section to the document
      doc.addSection({
        properties: {},
        children: personalSectionChildren,
      });

      // Add experience section
      if (resumeData.experience.length > 0) {
        doc.addSection({
          properties: {},
          children: [
            new Paragraph({
              text: "Work Experience",
              heading: HeadingLevel.HEADING_1,
              spacing: { before: 400, after: 200 },
            }),
            ...resumeData.experience.flatMap((exp, index) => {
              const expChildren = [];

              // Position and company
              expChildren.push(
                new Paragraph({
                  text: exp.position || "Position",
                  heading: HeadingLevel.HEADING_2,
                  spacing: { after: 100 },
                })
              );

              // Company, location, and duration
              const details = [];
              if (exp.company) details.push(exp.company);
              if (exp.location) details.push(exp.location);
              if (exp.duration) details.push(exp.duration);

              if (details.length > 0) {
                expChildren.push(
                  new Paragraph({
                    text: details.join(" | "),
                    spacing: { after: 100 },
                  })
                );
              }

              // Description with line breaks
              if (exp.description) {
                const descParagraphs = exp.description
                  .split("\n")
                  .filter((p) => p.trim() !== "");
                descParagraphs.forEach((paragraph) => {
                  expChildren.push(
                    new Paragraph({
                      text: paragraph,
                      spacing: { after: 100 },
                    })
                  );
                });
              }

              // Add spacing between experience items
              if (index < resumeData.experience.length - 1) {
                expChildren.push(
                  new Paragraph({ text: "", spacing: { after: 200 } })
                );
              }

              return expChildren;
            }),
          ],
        });
      }

      // Add education section
      if (resumeData.education.length > 0) {
        doc.addSection({
          properties: {},
          children: [
            new Paragraph({
              text: "Education",
              heading: HeadingLevel.HEADING_1,
              spacing: { before: 400, after: 200 },
            }),
            ...resumeData.education.flatMap((edu, index) => {
              const eduChildren = [];

              // Degree
              eduChildren.push(
                new Paragraph({
                  text: edu.degree || "Degree",
                  heading: HeadingLevel.HEADING_2,
                  spacing: { after: 100 },
                })
              );

              // School, location, and duration
              const details = [];
              if (edu.school) details.push(edu.school);
              if (edu.location) details.push(edu.location);
              if (edu.duration) details.push(edu.duration);

              if (details.length > 0) {
                eduChildren.push(
                  new Paragraph({
                    text: details.join(" | "),
                    spacing: { after: 100 },
                  })
                );
              }

              // Description with line breaks
              if (edu.description) {
                const descParagraphs = edu.description
                  .split("\n")
                  .filter((p) => p.trim() !== "");
                descParagraphs.forEach((paragraph) => {
                  eduChildren.push(
                    new Paragraph({
                      text: paragraph,
                      spacing: { after: 100 },
                    })
                  );
                });
              }

              // Add spacing between education items
              if (index < resumeData.education.length - 1) {
                eduChildren.push(
                  new Paragraph({ text: "", spacing: { after: 200 } })
                );
              }

              return eduChildren;
            }),
          ],
        });
      }

      // Add skills section
      const hasSkills = Object.values(resumeData.skills).some(
        (skill) => skill.trim() !== ""
      );
      if (hasSkills) {
        doc.addSection({
          properties: {},
          children: [
            new Paragraph({
              text: "Skills",
              heading: HeadingLevel.HEADING_1,
              spacing: { before: 400, after: 200 },
            }),
            ...Object.entries(resumeData.skills)
              .filter(([_, value]) => value.trim() !== "")
              .map(
                ([key, value]) =>
                  new Paragraph({
                    text: `${
                      key.charAt(0).toUpperCase() + key.slice(1)
                    }: ${value}`,
                    spacing: { after: 100 },
                  })
              ),
          ],
        });
      }

      // Add projects section
      if (resumeData.projects.length > 0) {
        doc.addSection({
          properties: {},
          children: [
            new Paragraph({
              text: "Projects",
              heading: HeadingLevel.HEADING_1,
              spacing: { before: 400, after: 200 },
            }),
            ...resumeData.projects.flatMap((project, index) => {
              const projectChildren = [];

              // Project name
              projectChildren.push(
                new Paragraph({
                  text: project.name || "Project Name",
                  heading: HeadingLevel.HEADING_2,
                  spacing: { after: 100 },
                })
              );

              // Technologies
              if (project.tech) {
                projectChildren.push(
                  new Paragraph({
                    text: `Technologies: ${project.tech}`,
                    spacing: { after: 100 },
                  })
                );
              }

              // URL if available
              if (project.url) {
                projectChildren.push(
                  new Paragraph({
                    children: [
                      new ExternalHyperlink({
                        children: [
                          new TextRun({
                            text: "View Project",
                            style: "Hyperlink",
                          }),
                        ],
                        link: project.url,
                      }),
                    ],
                    spacing: { after: 100 },
                  })
                );
              }

              // Description with line breaks
              if (project.description) {
                const descParagraphs = project.description
                  .split("\n")
                  .filter((p) => p.trim() !== "");
                descParagraphs.forEach((paragraph) => {
                  projectChildren.push(
                    new Paragraph({
                      text: paragraph,
                      spacing: { after: 100 },
                    })
                  );
                });
              }

              // Add spacing between project items
              if (index < resumeData.projects.length - 1) {
                projectChildren.push(
                  new Paragraph({ text: "", spacing: { after: 200 } })
                );
              }

              return projectChildren;
            }),
          ],
        });
      }

      // Generate the document
      const buffer = await docx.Packer.toBuffer(doc);
      const blob = new Blob([buffer], {
        type: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
      });
      saveAs(blob, `${resumeData.personalInfo.fullName || "resume"}.docx`);
    } catch (error) {
      console.error("Error generating Word document:", error);
      alert("Error generating Word document. Please try again.");
    }
  };

  // Reset form function
  const resetForm = () => {
    if (window.confirm("Are you sure you want to reset all data?")) {
      setResumeData({
        personalInfo: {
          fullName: "",
          jobTitle: "",
          email: "",
          phone: "",
          location: "",
          website: "",
          summary: "",
          image: null,
          imagePosition: "none",
          imageSize: 100,
          imageRadius: 50,
        },
        education: [],
        experience: [],
        skills: {
          technical: "",
          soft: "",
          languages: "",
          certifications: "",
        },
        projects: [],
      });
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 p-4 md:p-6">
      <div className="max-w-7xl mx-auto">
        <header className="text-center bg-white rounded-xl shadow-md p-6 mb-6 flex flex-col md:flex-row items-center md:items-start">
          {/* Image Section */}
          <div className="flex-shrink-0 mb-4 md:mb-0">
            <img
              className="w-40 h-44 md:w-52 md:h-56 object-contain rounded-lg"
              src={RahulImage}
              alt="Rahul"
            />
          </div>

          {/* Text Section */}
          <div className="mt-4 md:mt-16 md:ml-4 flex-1 text-center md:text-left">
            <h1 className="text-2xl md:text-4xl font-bold text-blue-800 mb-2">
              RAHUL MISHRA
            </h1>
            <h1 className="text-2xl md:text-4xl font-bold text-blue-800 mb-2">
              Professional Resume Builder
            </h1>
            <p className="text-gray-600 text-sm md:text-base">
              Create a professional resume in minutes with HD PDF export
            </p>
          </div>

          {/* PDF Section */}
          <div className="flex mt-6 md:mt-0 md:ml-4 gap-4 flex-wrap justify-center">
            <div className="border rounded-xl shadow-md overflow-hidden flex items-center justify-center">
              <iframe
                src={RahulPDF1}
                title="Resume Example 1"
                className="border-0 w-[150px] h-[200px] md:w-[200px] md:h-[250px] object-contain"
              />
            </div>
            <div className="border rounded-xl shadow-md overflow-hidden flex items-center justify-center">
              <iframe
                src={RahulPDF2}
                title="Resume Example 2"
                className="border-0 w-[150px] h-[200px] md:w-[200px] md:h-[250px] object-cover"
              />
            </div>
          </div>
        </header>

        <div className="flex flex-col lg:flex-row gap-6">
          {/* Form Section */}
          <div className="w-full lg:w-2/5 bg-white rounded-xl shadow-md p-6 overflow-y-auto max-h-screen">
            <div className="flex flex-wrap gap-2 mb-6">
              {[
                "personal",
                "education",
                "experience",
                "skills",
                "projects",
              ].map((tab) => (
                <button
                  key={tab}
                  className={`px-4 py-2 rounded-lg font-medium ${
                    activeTab === tab
                      ? "bg-blue-600 text-white"
                      : "bg-gray-100 text-gray-700 hover:bg-gray-200"
                  }`}
                  onClick={() => setActiveTab(tab)}
                >
                  {tab.charAt(0).toUpperCase() + tab.slice(1)}
                </button>
              ))}
            </div>

            <div className="mb-6">
              {activeTab === "personal" && (
                <PersonalInfoForm
                  data={resumeData.personalInfo}
                  onChange={(field, value) =>
                    handleInputChange("personalInfo", field, value)
                  }
                  onImageUpload={handleImageUpload}
                  onImageRemove={handleImageRemove}
                />
              )}

              {activeTab === "education" && (
                <EducationForm
                  data={resumeData.education}
                  onChange={(index, field, value) =>
                    handleArrayChange("education", index, field, value)
                  }
                  onAdd={() => addItem("education")}
                  onRemove={removeItem}
                />
              )}

              {activeTab === "experience" && (
                <ExperienceForm
                  data={resumeData.experience}
                  onChange={(index, field, value) =>
                    handleArrayChange("experience", index, field, value)
                  }
                  onAdd={() => addItem("experience")}
                  onRemove={removeItem}
                />
              )}

              {activeTab === "skills" && (
                <SkillsForm
                  data={resumeData.skills}
                  onChange={handleSkillsChange}
                />
              )}

              {activeTab === "projects" && (
                <ProjectsForm
                  data={resumeData.projects}
                  onChange={(index, field, value) =>
                    handleArrayChange("projects", index, field, value)
                  }
                  onAdd={() => addItem("projects")}
                  onRemove={removeItem}
                />
              )}
            </div>

            <div className="bg-gray-50 rounded-lg p-4 mb-6">
              <h3 className="text-lg font-semibold mb-4 text-gray-800">
                Customization Options
              </h3>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Color Theme
                  </label>
                  <select
                    className="w-full p-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    value={colorTheme}
                    onChange={(e) => setColorTheme(e.target.value)}
                  >
                    <option value="blue">Blue Theme</option>
                    <option value="green">Green Theme</option>
                    <option value="purple">Purple Theme</option>
                    <option value="dark">Dark Theme</option>
                    <option value="red">Red Theme</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Font Family
                  </label>
                  <select
                    className="w-full p-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    value={fontFamily}
                    onChange={(e) => setFontFamily(e.target.value)}
                  >
                    <option value="inter">Inter</option>
                    <option value="roboto">Roboto</option>
                    <option value="opensans">Open Sans</option>
                    <option value="lato">Lato</option>
                    <option value="georgia">Georgia</option>
                    <option value="courier">Courier New</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Text Size
                  </label>
                  <select
                    className="w-full p-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    value={textSize}
                    onChange={(e) => setTextSize(e.target.value)}
                  >
                    <option value="small">Small</option>
                    <option value="medium">Medium</option>
                    <option value="large">Large</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Page Layout
                  </label>
                  <select
                    className="w-full p-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    value={pageLayout}
                    onChange={(e) => setPageLayout(e.target.value)}
                  >
                    <option value="single">Single Page</option>
                    <option value="double">Double Page</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Column Layout
                  </label>
                  <select
                    className="w-full p-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    value={columnLayout}
                    onChange={(e) => setColumnLayout(e.target.value)}
                  >
                    <option value="single">Single Column</option>
                    <option value="double">Double Column</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Icons/Emojis
                  </label>
                  <select
                    className="w-full p-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    value={showIcons}
                    onChange={(e) => setShowIcons(e.target.value === "true")}
                  >
                    <option value={true}>Show Icons</option>
                    <option value={false}>Hide Icons</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    PDF Quality
                  </label>
                  <select
                    className="w-full p-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    value={pdfQuality}
                    onChange={(e) => setPdfQuality(e.target.value)}
                  >
                    <option value="standard">Standard</option>
                    <option value="high">High Definition</option>
                    <option value="ultra">Ultra HD</option>
                  </select>
                </div>
              </div>
            </div>

            <div className="flex flex-wrap gap-3">
              <button
                className="px-4 py-2 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 transition-colors disabled:opacity-50"
                onClick={downloadPDF}
                disabled={isGeneratingPDF}
              >
                {isGeneratingPDF ? "Generating PDF..." : "Download PDF"}
              </button>
              <button
                className="px-4 py-2 bg-green-600 text-white rounded-lg font-medium hover:bg-green-700 transition-colors"
                onClick={downloadWord}
              >
                Download Word
              </button>
              <button
                className="px-4 py-2 bg-gray-600 text-white rounded-lg font-medium hover:bg-gray-700 transition-colors"
                onClick={resetForm}
              >
                Reset All
              </button>
            </div>
          </div>

          {/* Preview Section */}
          <div className="w-full lg:w-3/5 bg-white rounded-xl shadow-md p-4">
            <div className="h-full overflow-auto">
              <div
                ref={resumeRef}
                className="resume-preview bg-white p-8 mx-auto"
                style={{
                  width: "210mm",
                  minHeight: "297mm",
                  fontFamily: fontOptions[fontFamily],
                  color: colorThemes[colorTheme].text,
                  backgroundColor:
                    colorTheme === "dark"
                      ? colorThemes[colorTheme].background
                      : "#ffffff",
                }}
              >
                <ResumeTemplate
                  data={resumeData}
                  showIcons={showIcons}
                  columnLayout={columnLayout}
                  colorTheme={colorThemes[colorTheme]}
                  textSize={textSizes[textSize]}
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

// Personal Information Form Component with Image Options
const PersonalInfoForm = ({ data, onChange, onImageUpload, onImageRemove }) => {
  return (
    <div>
      <h3 className="text-xl font-semibold mb-4 text-gray-800">
        Personal Information
      </h3>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Full Name
          </label>
          <input
            type="text"
            className="w-full p-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            value={data.fullName}
            onChange={(e) => onChange("fullName", e.target.value)}
            placeholder="Enter Your Name"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Job Title
          </label>
          <input
            type="text"
            className="w-full p-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            value={data.jobTitle}
            onChange={(e) => onChange("jobTitle", e.target.value)}
            placeholder="Frontend Developer"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Email
          </label>
          <input
            type="email"
            className="w-full p-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            value={data.email}
            onChange={(e) => onChange("email", e.target.value)}
            placeholder="Enter Your Email"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Phone
          </label>
          <input
            type="tel"
            className="w-full p-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            value={data.phone}
            onChange={(e) => onChange("phone", e.target.value)}
            placeholder="Your Number"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Location
          </label>
          <input
            type="text"
            className="w-full p-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            value={data.location}
            onChange={(e) => onChange("location", e.target.value)}
            placeholder="City,Country"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Website/LinkedIn
          </label>
          <input
            type="url"
            className="w-full p-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            value={data.website}
            onChange={(e) => onChange("website", e.target.value)}
            placeholder="linkedin.com"
          />
        </div>
      </div>

      {/* Image Upload Section */}
      <div className="mb-4">
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Profile Image
        </label>
        {data.image ? (
          <div className="flex flex-col gap-4">
            <div className="flex items-center gap-4">
              <img
                src={data.image}
                alt="Profile"
                className="w-20 h-20 object-cover rounded-lg border-2 border-gray-300"
              />
              <button
                type="button"
                className="px-3 py-1 bg-red-600 text-white rounded-md text-sm hover:bg-red-700 transition-colors"
                onClick={onImageRemove}
              >
                Remove Image
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 p-4 bg-gray-50 rounded-lg">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Image Position
                </label>
                <select
                  className="w-full p-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  value={data.imagePosition}
                  onChange={(e) => onChange("imagePosition", e.target.value)}
                >
                  <option value="none">No Image</option>
                  <option value="left">Left</option>
                  <option value="right">Right</option>
                  <option value="top">Top</option>
                  <option value="center">Center</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Image Size (px)
                </label>
                <input
                  type="range"
                  min="1"
                  max="300"
                  className="w-full"
                  value={data.imageSize}
                  onChange={(e) =>
                    onChange("imageSize", parseInt(e.target.value))
                  }
                />
                <span className="text-sm text-gray-600">
                  {data.imageSize}px
                </span>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Border Radius (%)
                </label>
                <input
                  type="range"
                  min="0"
                  max="50"
                  className="w-full"
                  value={data.imageRadius}
                  onChange={(e) =>
                    onChange("imageRadius", parseInt(e.target.value))
                  }
                />
                <span className="text-sm text-gray-600">
                  {data.imageRadius}%
                </span>
              </div>
            </div>
          </div>
        ) : (
          <div>
            <input
              type="file"
              accept="image/*"
              onChange={onImageUpload}
              id="profile-image"
              className="hidden"
            />
            <label
              htmlFor="profile-image"
              className="inline-block px-4 py-2 bg-blue-600 text-white rounded-md cursor-pointer hover:bg-blue-700 transition-colors"
            >
              Upload Image
            </label>
          </div>
        )}
      </div>

      <div className="mb-4">
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Professional Summary (Use Shift+Enter for line breaks)
        </label>
        <textarea
          className="w-full p-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
          value={data.summary}
          onChange={(e) => onChange("summary", e.target.value)}
          placeholder="A brief summary of your professional background..."
          rows="4"
          onKeyDown={(e) => {
            if (e.key === "Enter" && !e.shiftKey) {
              e.preventDefault();
            }
          }}
        />
      </div>
    </div>
  );
};

// Education Form Component
const EducationForm = ({ data, onChange, onAdd, onRemove }) => {
  return (
    <div>
      <h3 className="text-xl font-semibold mb-4 text-gray-800">
        Education History
      </h3>
      {data.map((edu, index) => (
        <div key={index} className="bg-gray-50 p-4 rounded-lg mb-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-3">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                School/University
              </label>
              <input
                type="text"
                className="w-full p-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                value={edu.school}
                onChange={(e) => onChange(index, "school", e.target.value)}
                placeholder="University of Example"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Degree
              </label>
              <input
                type="text"
                className="w-full p-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                value={edu.degree}
                onChange={(e) => onChange(index, "degree", e.target.value)}
                placeholder="Bachelor of Science in Computer Science"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Duration
              </label>
              <input
                type="text"
                className="w-full p-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                value={edu.duration}
                onChange={(e) => onChange(index, "duration", e.target.value)}
                placeholder="2018 - 2022"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Location
              </label>
              <input
                type="text"
                className="w-full p-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                value={edu.location}
                onChange={(e) => onChange(index, "location", e.target.value)}
                placeholder="Your location"
              />
            </div>
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Description (Use Shift+Enter for line breaks)
              </label>
              <textarea
                className="w-full p-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                value={edu.description}
                onChange={(e) => onChange(index, "description", e.target.value)}
                placeholder="Relevant courses, achievements, etc."
                rows="3"
                onKeyDown={(e) => {
                  if (e.key === "Enter" && !e.shiftKey) {
                    e.preventDefault();
                  }
                }}
              />
            </div>
          </div>
          <button
            className="px-3 py-1 bg-red-600 text-white rounded-md text-sm hover:bg-red-700 transition-colors"
            onClick={() => onRemove("education", index)}
          >
            Remove
          </button>
        </div>
      ))}
      <button
        className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors flex items-center gap-1"
        onClick={onAdd}
      >
        <span>+</span> Add Education
      </button>
    </div>
  );
};

// Experience Form Component
const ExperienceForm = ({ data, onChange, onAdd, onRemove }) => {
  return (
    <div>
      <h3 className="text-xl font-semibold mb-4 text-gray-800">
        Work Experience
      </h3>
      {data.map((exp, index) => (
        <div key={index} className="bg-gray-50 p-4 rounded-lg mb-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-3">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Company
              </label>
              <input
                type="text"
                className="w-full p-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                value={exp.company}
                onChange={(e) => onChange(index, "company", e.target.value)}
                placeholder="Example Corp"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Position
              </label>
              <input
                type="text"
                className="w-full p-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                value={exp.position}
                onChange={(e) => onChange(index, "position", e.target.value)}
                placeholder="Frontend Developer"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Duration
              </label>
              <input
                type="text"
                className="w-full p-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                value={exp.duration}
                onChange={(e) => onChange(index, "duration", e.target.value)}
                placeholder="Jan 2020 - Present"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Location
              </label>
              <input
                type="text"
                className="w-full p-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                value={exp.location}
                onChange={(e) => onChange(index, "location", e.target.value)}
                placeholder="Your location"
              />
            </div>
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Description (Use Shift+Enter for line breaks)
              </label>
              <textarea
                className="w-full p-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                value={exp.description}
                onChange={(e) => onChange(index, "description", e.target.value)}
                placeholder="Responsibilities, achievements, etc."
                rows="4"
                onKeyDown={(e) => {
                  if (e.key === "Enter" && !e.shiftKey) {
                    e.preventDefault();
                  }
                }}
              />
            </div>
          </div>
          <button
            className="px-3 py-1 bg-red-600 text-white rounded-md text-sm hover:bg-red-700 transition-colors"
            onClick={() => onRemove("experience", index)}
          >
            Remove
          </button>
        </div>
      ))}
      <button
        className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors flex items-center gap-1"
        onClick={onAdd}
      >
        <span>+</span> Add Experience
      </button>
    </div>
  );
};

// Skills Form Component
const SkillsForm = ({ data, onChange }) => {
  return (
    <div>
      <h3 className="text-xl font-semibold mb-4 text-gray-800">
        Skills & Expertise
      </h3>
      <div className="grid grid-cols-1 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Technical Skills (comma separated)
          </label>
          <textarea
            className="w-full p-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            value={data.technical}
            onChange={(e) => onChange("technical", e.target.value)}
            placeholder="JavaScript, React, HTML, CSS, Node.js"
            rows="3"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Soft Skills (comma separated)
          </label>
          <textarea
            className="w-full p-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            value={data.soft}
            onChange={(e) => onChange("soft", e.target.value)}
            placeholder="Communication, Teamwork, Problem-solving"
            rows="2"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Languages (comma separated)
          </label>
          <input
            type="text"
            className="w-full p-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            value={data.languages}
            onChange={(e) => onChange("languages", e.target.value)}
            placeholder="English (Native), Spanish (Intermediate)"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Certifications (comma separated)
          </label>
          <input
            type="text"
            className="w-full p-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            value={data.certifications}
            onChange={(e) => onChange("certifications", e.target.value)}
            placeholder="AWS Certified Developer, Google Analytics"
          />
        </div>
      </div>
    </div>
  );
};

// Projects Form Component
const ProjectsForm = ({ data, onChange, onAdd, onRemove }) => {
  return (
    <div>
      <h3 className="text-xl font-semibold mb-4 text-gray-800">Projects</h3>
      {data.map((project, index) => (
        <div key={index} className="bg-gray-50 p-4 rounded-lg mb-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-3">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Project Name
              </label>
              <input
                type="text"
                className="w-full p-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                value={project.name}
                onChange={(e) => onChange(index, "name", e.target.value)}
                placeholder="E-commerce Website"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Technologies Used
              </label>
              <input
                type="text"
                className="w-full p-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                value={project.tech}
                onChange={(e) => onChange(index, "tech", e.target.value)}
                placeholder="React, Node.js, MongoDB"
              />
            </div>
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Project URL (optional)
              </label>
              <input
                type="url"
                className="w-full p-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                value={project.url}
                onChange={(e) => onChange(index, "url", e.target.value)}
                placeholder="https://example.com"
              />
            </div>
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Description (Use Shift+Enter for line breaks)
              </label>
              <textarea
                className="w-full p-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                value={project.description}
                onChange={(e) => onChange(index, "description", e.target.value)}
                placeholder="Project goals, your role, outcomes, etc."
                rows="3"
                onKeyDown={(e) => {
                  if (e.key === "Enter" && !e.shiftKey) {
                    e.preventDefault();
                  }
                }}
              />
            </div>
          </div>
          <button
            className="px-3 py-1 bg-red-600 text-white rounded-md text-sm hover:bg-red-700 transition-colors"
            onClick={() => onRemove("projects", index)}
          >
            Remove
          </button>
        </div>
      ))}
      <button
        className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors flex items-center gap-1"
        onClick={onAdd}
      >
        <span>+</span> Add Project
      </button>
    </div>
  );
};

// Resume Template Component with enhanced styling for PDF clarity
const ResumeTemplate = ({
  data,
  showIcons,
  columnLayout,
  colorTheme,
  textSize,
}) => {
  const { personalInfo, education, experience, skills, projects } = data;

  return (
    <div
      className={`resume-template ${
        columnLayout === "double" ? "double-column" : ""
      }`}
    >
      <header
        className="resume-header mb-5 pb-4 border-b-2"
        style={{ borderColor: colorTheme.secondary }}
      >
        <div
          className={`header-content flex ${
            personalInfo.image && personalInfo.imagePosition !== "none"
              ? personalInfo.imagePosition === "left"
                ? "flex-row"
                : personalInfo.imagePosition === "right"
                ? "flex-row-reverse"
                : personalInfo.imagePosition === "top"
                ? "flex-col items-center"
                : "flex-col items-center"
              : ""
          }
          gap-4`}
        >
          {personalInfo.image && personalInfo.imagePosition !== "none" && (
            <div className="profile-image-container flex-shrink-0">
              <img
                src={personalInfo.image}
                alt="Profile"
                className="profile-image object-cover border-2"
                style={{
                  width: `${personalInfo.imageSize}px`,
                  height: `${personalInfo.imageSize}px`,
                  borderRadius: `${personalInfo.imageRadius}%`,
                  borderColor: colorTheme.primary,
                }}
              />
            </div>
          )}

          <div className="header-text flex-1 text-center">
            <h1
              className="resume-name font-bold mb-1"
              style={{ color: colorTheme.primary, fontSize: textSize.name }}
            >
              {personalInfo.fullName || "Your Name"}
            </h1>
            <p
              className="job-title font-semibold mb-3"
              style={{ color: colorTheme.accent, fontSize: textSize.title }}
            >
              {personalInfo.jobTitle || "Professional Title"}
            </p>
            <div
              className="contact-info flex flex-wrap justify-center gap-3"
              style={{ fontSize: textSize.body }}
            >
              {personalInfo.email && (
                <span>
                  {showIcons ? "📧 " : ""}
                  {personalInfo.email}
                </span>
              )}
              {personalInfo.phone && (
                <span>
                  {showIcons ? "📞 " : ""}
                  {personalInfo.phone}
                </span>
              )}
              {personalInfo.location && (
                <span>
                  {showIcons ? "📍 " : ""}
                  {personalInfo.location}
                </span>
              )}
              {personalInfo.website && (
                <span>
                  {showIcons ? "🔗 " : ""}
                  {personalInfo.website}
                </span>
              )}
            </div>
          </div>
        </div>
      </header>

      {personalInfo.summary && (
        <section className="resume-section summary-section mb-6">
          <h2
            className="font-bold uppercase mb-3 pb-1 border-b"
            style={{
              color: colorTheme.primary,
              fontSize: textSize.section,
              borderColor: colorTheme.secondary,
            }}
          >
            {showIcons ? "📝 " : ""}Professional Summary
          </h2>
          <div className="summary-text" style={{ fontSize: textSize.body }}>
            {personalInfo.summary.split("\n").map((paragraph, index) => (
              <p key={index} className="mb-2">
                {paragraph}
              </p>
            ))}
          </div>
        </section>
      )}

      <div
        className={`resume-columns ${
          columnLayout === "double" ? "grid grid-cols-2 gap-6" : ""
        }`}
      >
        <div className="column-left">
          {experience.length > 0 && (
            <section className="resume-section experience-section mb-6">
              <h2
                className="font-bold uppercase mb-3 pb-1 border-b"
                style={{
                  color: colorTheme.primary,
                  fontSize: textSize.section,
                  borderColor: colorTheme.secondary,
                }}
              >
                {showIcons ? "💼 " : ""}Work Experience
              </h2>
              {experience.map((exp, index) => (
                <div key={index} className="experience-item mb-4">
                  <div className="experience-header flex justify-between items-start mb-1">
                    <h3
                      className="font-semibold"
                      style={{ fontSize: textSize.body }}
                    >
                      {exp.position}
                    </h3>
                    <span
                      className="text-sm whitespace-nowrap"
                      style={{ color: colorTheme.secondary }}
                    >
                      {exp.duration}
                    </span>
                  </div>
                  <p
                    className="company font-medium mb-2"
                    style={{
                      color: colorTheme.accent,
                      fontSize: textSize.body,
                    }}
                  >
                    {exp.company} {exp.location && `| ${exp.location}`}
                  </p>
                  <div
                    className="description"
                    style={{ fontSize: textSize.body }}
                  >
                    {exp.description.split("\n").map((paragraph, i) => (
                      <p key={i} className="mb-1">
                        {paragraph}
                      </p>
                    ))}
                  </div>
                </div>
              ))}
            </section>
          )}

          {education.length > 0 && (
            <section className="resume-section education-section mb-6">
              <h2
                className="font-bold uppercase mb-3 pb-1 border-b"
                style={{
                  color: colorTheme.primary,
                  fontSize: textSize.section,
                  borderColor: colorTheme.secondary,
                }}
              >
                {showIcons ? "🎓 " : ""}Education
              </h2>
              {education.map((edu, index) => (
                <div key={index} className="education-item mb-4">
                  <div className="education-header flex justify-between items-start mb-1">
                    <h3
                      className="font-semibold"
                      style={{ fontSize: textSize.body }}
                    >
                      {edu.degree}
                    </h3>
                    <span
                      className="text-sm whitespace-nowrap"
                      style={{ color: colorTheme.secondary }}
                    >
                      {edu.duration}
                    </span>
                  </div>
                  <p
                    className="school font-medium mb-2"
                    style={{
                      color: colorTheme.accent,
                      fontSize: textSize.body,
                    }}
                  >
                    {edu.school} {edu.location && `| ${edu.location}`}
                  </p>
                  <div
                    className="description"
                    style={{ fontSize: textSize.body }}
                  >
                    {edu.description.split("\n").map((paragraph, i) => (
                      <p key={i} className="mb-1">
                        {paragraph}
                      </p>
                    ))}
                  </div>
                </div>
              ))}
            </section>
          )}
        </div>

        <div className="column-right">
          {(skills.technical ||
            skills.soft ||
            skills.languages ||
            skills.certifications) && (
            <section className="resume-section skills-section mb-6">
              <h2
                className="font-bold uppercase mb-3 pb-1 border-b"
                style={{
                  color: colorTheme.primary,
                  fontSize: textSize.section,
                  borderColor: colorTheme.secondary,
                }}
              >
                {showIcons ? "🛠️ " : ""}Skills
              </h2>
              <div className="skills-grid grid gap-4">
                {skills.technical && (
                  <div className="skill-category">
                    <h3
                      className="font-semibold mb-1"
                      style={{ fontSize: textSize.body }}
                    >
                      {showIcons ? "💻 " : ""}Technical Skills
                    </h3>
                    <p style={{ fontSize: textSize.body }}>
                      {skills.technical}
                    </p>
                  </div>
                )}
                {skills.soft && (
                  <div className="skill-category">
                    <h3
                      className="font-semibold mb-1"
                      style={{ fontSize: textSize.body }}
                    >
                      {showIcons ? "🤝 " : ""}Soft Skills
                    </h3>
                    <p style={{ fontSize: textSize.body }}>{skills.soft}</p>
                  </div>
                )}
                {skills.languages && (
                  <div className="skill-category">
                    <h3
                      className="font-semibold mb-1"
                      style={{ fontSize: textSize.body }}
                    >
                      {showIcons ? "🌐 " : ""}Languages
                    </h3>
                    <p style={{ fontSize: textSize.body }}>
                      {skills.languages}
                    </p>
                  </div>
                )}
                {skills.certifications && (
                  <div className="skill-category">
                    <h3
                      className="font-semibold mb-1"
                      style={{ fontSize: textSize.body }}
                    >
                      {showIcons ? "📜 " : ""}Certifications
                    </h3>
                    <p style={{ fontSize: textSize.body }}>
                      {skills.certifications}
                    </p>
                  </div>
                )}
              </div>
            </section>
          )}

          {projects.length > 0 && (
            <section className="resume-section projects-section mb-6">
              <h2
                className="font-bold uppercase mb-3 pb-1 border-b"
                style={{
                  color: colorTheme.primary,
                  fontSize: textSize.section,
                  borderColor: colorTheme.secondary,
                }}
              >
                {showIcons ? "🚀 " : ""}Projects
              </h2>
              {projects.map((project, index) => (
                <div key={index} className="project-item mb-4">
                  <h3
                    className="project-name font-semibold mb-1"
                    style={{ fontSize: textSize.body }}
                  >
                    {project.name}
                  </h3>
                  {project.tech && (
                    <p
                      className="tech-stack mb-1"
                      style={{
                        color: colorTheme.accent,
                        fontSize: textSize.body,
                      }}
                    >
                      Technologies: {project.tech}
                    </p>
                  )}
                  {project.url && (
                    <p className="project-url mb-2">
                      <a
                        href={project.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        style={{
                          color: colorTheme.secondary,
                          fontSize: textSize.body,
                        }}
                      >
                        {showIcons ? "🔗 " : ""}View Project
                      </a>
                    </p>
                  )}
                  <div
                    className="description"
                    style={{ fontSize: textSize.body }}
                  >
                    {project.description.split("\n").map((paragraph, i) => (
                      <p key={i} className="mb-1">
                        {paragraph}
                      </p>
                    ))}
                  </div>
                </div>
              ))}
            </section>
          )}
        </div>
      </div>
    </div>
  );
};

export default ResumeBuilder;
