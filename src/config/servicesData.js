/**
 * Services Data Hierarchy for V & N Business Services
 * Centralized service definitions, coverage scopes, and statuses.
 */

export const serviceCategories = [
  {
    id: 'construction-technical',
    letter: 'A',
    title: 'Construction & Technical Consultancy',
    shortTitle: 'Construction & Technical',
    path: '/services#construction-technical',
    isComingSoon: false,
    description: 'Technical, architectural, and structural engineering consultancy for commercial establishments, industrial facilities, and residential properties.',
    items: [
      {
        id: 'construction',
        title: 'Construction',
        path: '/services/construction',
        isComingSoon: false,
        summary: 'Professional consultancy for building projects, site planning, and construction coordination.',
        description: 'V & N Business Services provides technical guidance for new building construction and civil works. We advise clients on project feasibility, coordinate technical planning, and assist with monitoring construction progression across commercial and residential developments.',
        covers: [
          'Initial project feasibility review and spatial planning coordination',
          'Civil works advisory and basic site layout planning',
          'Coordination with contractors and technical supervisors',
          'Quality checks guidance and material selection advisory',
          'Construction schedule monitoring and milestone assessments'
        ]
      },
      {
        id: 'renovation',
        title: 'Renovation',
        path: '/services/renovation',
        isComingSoon: false,
        summary: 'Advisory for structural alterations, refurbishment, and building retrofits.',
        description: 'Assistance for property owners and commercial businesses planning structural modifications, repairs, or modernization of existing facilities. We guide you through assessing existing structures and planning safe, functional renovations.',
        covers: [
          'Pre-renovation structural assessment guidance',
          'Space optimization and alteration planning',
          'Refurbishment coordination for commercial and residential premises',
          'Waterproofing, retrofitting, and structural repair advisory',
          'Cost and material estimate coordination'
        ]
      },
      {
        id: 'interior-work',
        title: 'Interior Work',
        path: '/services/interior-work',
        isComingSoon: false,
        summary: 'Planning and technical coordination for commercial and residential interior fit-outs.',
        description: 'Consultancy support for commercial offices, retail outlets, and residential properties seeking functional, compliant interior fit-outs. We help coordinate space planning, material specifications, and execution advisory.',
        covers: [
          'Space planning and floor plan zoning coordination',
          'Commercial office and retail layout advisory',
          'Interior finishes and material specification guidance',
          'Coordination with fit-out vendors and craftsmen',
          'Electrical and plumbing route coordination guidance'
        ]
      },
      {
        id: 'exterior-work',
        title: 'Exterior Work',
        path: '/services/exterior-work',
        isComingSoon: false,
        summary: 'Consultancy for façade enhancements, perimeter structures, and exterior civil improvements.',
        description: 'Advisory services focused on external building improvements, façade treatments, drainage infrastructure, and boundary developments for commercial and residential buildings.',
        covers: [
          'Façade treatment and elevation planning advisory',
          'Perimeter wall, fencing, and boundary structure guidance',
          'Stormwater drainage and exterior paving planning',
          'Weatherproofing and exterior surface coatings advisory',
          'Site access and parking layout coordination'
        ]
      },
      {
        id: 'architecture',
        title: 'Architecture',
        path: '/services/architecture',
        isComingSoon: false,
        summary: 'Architectural planning, drawing coordination, and spatial design guidance.',
        description: 'We assist clients in articulating spatial requirements, developing conceptual layout drawings, and coordinating architectural documentation for commercial and residential projects in Delhi and NCR.',
        covers: [
          'Conceptual design and spatial requirements analysis',
          'Architectural floor plans and elevation review',
          'Coordination of working drawings and technical drafting',
          'Bylaw alignment and building norms review',
          'Ventilation, daylighting, and circulation optimization'
        ]
      },
      {
        id: 'structural-engineering',
        title: 'Structural Engineering',
        path: '/services/structural-engineering',
        isComingSoon: false,
        summary: 'Engineering advisory for load-bearing assessments, foundation design, and structural integrity.',
        description: 'Consultancy for structural stability, foundation analysis, and reinforced concrete/steel design coordination. We provide technical advisory to ensure built structures are robust, compliant, and durable.',
        covers: [
          'Structural load analysis and design coordination',
          'Foundation type assessment based on soil context',
          'Reinforced concrete (RCC) and structural steel advisory',
          'Structural distress inspection and strengthening guidance',
          'Review of structural drawings and member specifications'
        ]
      },
      {
        id: 'structural-stability-certificates',
        title: 'Structural Stability Certificates',
        path: '/services/structural-stability-certificates',
        isComingSoon: false,
        summary: 'Facilitating structural safety assessments and stability documentation coordination.',
        description: 'We guide commercial property owners, factories, and schools through the process of obtaining formal structural stability certificates required by municipal and licensing authorities.',
        disclaimer: 'Note: Official structural stability certificates require an in-person assessment and formal sign-off by a qualified, competent structural engineer as prescribed by local bylaws. The website itself does not generate or validate certificates.',
        covers: [
          'Review of existing structural documentation and drawings',
          'Coordination of on-site visual and technical structural inspections',
          'Identification of non-destructive testing (NDT) requirements if necessary',
          'Liaison with certified structural engineers for inspection reports',
          'Compilation of documentation for municipal or statutory submissions'
        ]
      },
    ],
  },
  {
    id: 'licensing-compliance',
    letter: 'B',
    title: 'Licensing & Statutory Compliance',
    shortTitle: 'Licensing & Compliance',
    path: '/services#licensing-compliance',
    isComingSoon: false,
    description: 'Comprehensive statutory licensing, regulatory approvals, and environmental compliances across Delhi and NCR.',
    items: [
      {
        id: 'municipal-licences',
        title: 'Municipal Licences',
        path: '/services/municipal-licences',
        isComingSoon: false,
        hasSubmenu: true,
        summary: 'Liaison and documentation advisory for municipal corporation registrations in Delhi and NCR.',
        description: 'Guidance for commercial establishments, offices, and institutions to secure municipal operational permissions across local municipal bodies including MCD, MCG, and MCF.',
        covers: [
          'Municipal trade and health licensing documentation',
          'Zonal municipal jurisdiction review and categorization',
          'Property tax receipt and occupancy document verification',
          'Application compilation and portal submission guidance',
          'Renewal tracking and compliance verification'
        ],
        children: [
          {
            id: 'mcd',
            title: 'MCD',
            fullName: 'Municipal Corporation of Delhi',
            path: '/services/municipal-licences/mcd',
            isComingSoon: false,
            summary: 'Municipal licensing and regulatory filings under the Municipal Corporation of Delhi.',
            description: 'Assisting commercial establishments and business premises situated within Delhi with Municipal Corporation of Delhi (MCD) trade licenses, storage licenses, and municipal compliance filings.',
            covers: [
              'MCD general trade and storage license applications',
              'Health trade license documentation for applicable commercial entities',
              'Documentation review including ownership proof, NOC, and site layout',
              'Assistance with MCD online portal filing and fees guidance',
              'Periodic renewal documentation coordination'
            ]
          },
          {
            id: 'mcg',
            title: 'MCG',
            fullName: 'Municipal Corporation of Gurugram',
            path: '/services/municipal-licences/mcg',
            isComingSoon: false,
            summary: 'Municipal trade permits and commercial registrations under MCG Gurugram.',
            description: 'Advisory and documentation assistance for businesses, retail shops, and commercial entities operating within the jurisdiction of the Municipal Corporation of Gurugram (MCG).',
            covers: [
              'MCG trade license application preparation and documentation',
              'Commercial premise compliance review under Haryana municipal norms',
              'Verification of property ID and commercial establishment records',
              'Liaison support for municipal inspections and queries',
              'License renewal and modification guidance'
            ]
          },
          {
            id: 'mcf',
            title: 'MCF',
            fullName: 'Municipal Corporation of Faridabad',
            path: '/services/municipal-licences/mcf',
            isComingSoon: false,
            summary: 'Municipal business permissions and licensing under MCF Faridabad.',
            description: 'Guidance for business enterprises and commercial properties within the Municipal Corporation of Faridabad (MCF) limits for trade licenses and statutory municipal clearances.',
            covers: [
              'MCF trade and business license application compilation',
              'Premises verification and required statutory document checks',
              'Faridabad municipal zone categorization advisory',
              'Submission assistance on the relevant Haryana municipal portal',
              'Renewal coordination and compliance maintenance'
            ]
          },
        ],
      },
      {
        id: 'pollution-control',
        title: 'Pollution-Control Permissions',
        path: '/services/pollution-control',
        isComingSoon: false,
        hasSubmenu: true,
        summary: 'Environmental permissions and consent advisory under state pollution control boards.',
        description: 'Advisory on environmental clearances including Consent to Establish (CTE) and Consent to Operate (CTO) for manufacturing units, healthcare facilities, and commercial establishments.',
        covers: [
          'Industry categorization assessment (White, Green, Orange, Red)',
          'Consent to Establish (CTE) application preparation',
          'Consent to Operate (CTO) renewal and documentation support',
          'Effluent and emission parameters documentation guidance',
          'Environmental compliance audit and document checklist review'
        ],
        children: [
          {
            id: 'dpcc',
            title: 'DPCC',
            fullName: 'Delhi Pollution Control Committee',
            path: '/services/pollution-control/dpcc',
            isComingSoon: false,
            summary: 'Environmental consent and regulatory filings with the Delhi Pollution Control Committee.',
            description: 'Specialized advisory for industrial and commercial units operating in the NCT of Delhi for securing and renewing DPCC consents (CTE and CTO).',
            covers: [
              'DPCC industry classification advisory under Delhi environmental rules',
              'CTE (Consent to Establish) documentation and online portal application',
              'CTO (Consent to Operate) initial filing and renewal management',
              'Guidance on DG set permissions and acoustic enclosure norms',
              'Coordination on queries raised by DPCC inspecting officials'
            ]
          },
          {
            id: 'hspcb',
            title: 'HSPCB',
            fullName: 'Haryana State Pollution Control Board',
            path: '/services/pollution-control/hspcb',
            isComingSoon: false,
            summary: 'Pollution board consent filings under the Haryana State Pollution Control Board.',
            description: 'Assisting industrial units, commercial projects, and warehouses across Haryana with HSPCB environmental consent applications and compliance reporting.',
            covers: [
              'HSPCB enterprise category classification (Orange, Green, White)',
              'Preparation of CTE and CTO dossiers for Haryana industrial units',
              'Advisory on air emission and wastewater treatment documentation',
              'Online application submission on the Haryana OCMMS portal',
              'Timely renewal tracking and environmental statement filings'
            ]
          },
        ],
      },
      {
        id: 'factory-licence',
        title: 'Factory Licence',
        path: '/services/factory-licence',
        isComingSoon: false,
        summary: 'Factory plan approval and licensing advisory under the Factories Act.',
        description: 'Guidance for manufacturing facilities and industrial establishments on obtaining and renewing factory licenses, complying with safety, health, and welfare statutory requirements.',
        covers: [
          'Factory building plan approval guidance and layout review',
          'Installed power and workforce threshold assessment under the Factories Act',
          'Documentation compilation for Directorate of Industrial Safety & Health',
          'Safety policy, fire safety, and environmental measure records guidance',
          'Annual renewal tracking and licence amendments support'
        ]
      },
      {
        id: 'labour-licence',
        title: 'Labour / Contract Labour Licence',
        path: '/services/labour-licence',
        isComingSoon: false,
        summary: 'Registration and licensing advisory under applicable contract labour regulations.',
        description: 'Advisory for principal employers and contractors under the Contract Labour (Regulation and Abolition) Act, ensuring statutory employee coverage and valid registrations.',
        covers: [
          'Principal employer registration assistance (Form I)',
          'Contractor licence application preparation (Form IV / Form V)',
          'Contract labour register maintenance guidance (Form XIII, Muster roll, etc.)',
          'Statutory compliance checklist for wages, PF, and ESI coordination',
          'Licence renewal and amendment filing advisory'
        ]
      },
      {
        id: 'shops-establishments',
        title: 'Shops and Establishments Registration',
        path: '/services/shops-establishments',
        isComingSoon: false,
        summary: 'Mandatory registration advisory for commercial shops, offices, and establishments.',
        description: 'Helping commercial offices, retail shops, and service establishments obtain their statutory Shops and Establishments registration under local state Acts in Delhi and Haryana.',
        covers: [
          'Eligibility and timeline assessment for new commercial establishments',
          'Verification of premise ownership/lease and identity documents',
          'Online application compilation on the respective state labour portal',
          'Guidance on statutory notices, working hours, and register maintenance',
          'Certificate download coordination and renewal guidance'
        ]
      },
      {
        id: 'trade-licence',
        title: 'Trade Licence',
        path: '/services/trade-licence',
        isComingSoon: false,
        summary: 'Local authority trade permit advisory for commercial and retail operations.',
        description: 'Advisory support for enterprises requiring local municipal trade licenses to carry out trade, commerce, or manufacturing without statutory violation.',
        covers: [
          'Identification of applicable trade category and fee schedule review',
          'Documentation assembly (NOC, site map, ownership, identity proofs)',
          'Submission to the relevant municipal authority or online single window',
          'Guidance during municipal premise verification if required',
          'Periodic trade licence renewal management'
        ]
      },
    ],
  },
  {
    id: 'hr-advisory',
    letter: 'C',
    title: 'HR & Advisory',
    shortTitle: 'HR & Advisory',
    path: '/services#hr-advisory',
    isComingSoon: false,
    description: 'Assisting commercial enterprises with payroll administration, candidate sourcing, workplace policy formulation, POSH compliance frameworks, manpower coordination, and agreement drafting.',
    items: [
      {
        id: 'payroll',
        title: 'Payroll Management',
        shortTitle: 'Payroll Management',
        path: '/services/payroll',
        isComingSoon: false,
        summary: 'Assistance with payroll processing, salary administration and related payroll requirements.',
        description: 'Assistance with payroll processing, salary administration and related payroll requirements.',
        covers: [
          'Guidance on salary structure components, allowances, and statutory deduction frameworks',
          'Assistance with monthly attendance, leave calculation, and salary register coordination',
          'Support with statutory payroll deductions calculation (PF, ESI, TDS) according to client requirements',
          'Preparation of salary disbursement statements and payroll summaries',
          'Assistance with payslip generation and payroll record maintenance'
        ]
      },
      {
        id: 'recruitment',
        title: 'Recruitment',
        shortTitle: 'Recruitment',
        path: '/services/recruitment',
        isComingSoon: false,
        summary: 'Support with hiring requirements, candidate sourcing and recruitment coordination.',
        description: 'Support with hiring requirements, candidate sourcing and recruitment coordination.',
        covers: [
          'Review of role requirements, job descriptions, and qualification criteria',
          'Candidate sourcing across administrative, operational, and commercial profiles',
          'Initial resume screening and shortlisting against client specifications',
          'Coordination of interview schedules and candidate communication',
          'Assistance with offer letter dissemination and joining coordination'
        ]
      },
      {
        id: 'departmental-audits',
        title: 'Departmental Audits',
        shortTitle: 'Departmental Audits',
        path: '/services/departmental-audits',
        isComingSoon: false,
        summary: 'Review of departmental processes, records and operational practices based on the customer\'s requirements.',
        description: 'Review of departmental processes, records and operational practices based on the customer\'s requirements.',
        covers: [
          'Review of departmental registers, attendance files, and internal HR records',
          'Gap assessment of operational workflows against internal policies',
          'Verification of statutory register maintenance (leave records, wages, employee records)',
          'Documentation of operational discrepancies and process bottlenecks',
          'Preparation of an advisory summary report with actionable improvement recommendations'
        ]
      },
      {
        id: 'hr-policies',
        title: 'HR Policies',
        shortTitle: 'HR Policies',
        path: '/services/hr-policies',
        isComingSoon: false,
        summary: 'Assistance with preparing and reviewing workplace policies, including leave, attendance and employee procedures.',
        description: 'Assistance with preparing and reviewing workplace policies, including leave, attendance and employee procedures.',
        covers: [
          'Drafting structured employee handbooks and workplace code of conduct',
          'Formulation of leave policies, working hours, and attendance regularisation guidelines',
          'Preparation of grievance redressal, disciplinary, and appraisal processes',
          'Review and modernisation of existing company employment guidelines',
          'Support with policy dissemination and acknowledgement documentation'
        ]
      },
      {
        id: 'posh-support',
        title: 'POSH Policy & Complaint Support',
        shortTitle: 'POSH Support',
        path: '/services/posh-support',
        isComingSoon: false,
        requiresDedicatedRoute: true,
        summary: 'Assistance relating to workplace sexual-harassment prevention policies and appropriate complaint-support processes.',
        description: 'Assistance relating to workplace sexual-harassment prevention policies and appropriate complaint-support processes.',
        covers: [
          'Assistance with drafting and contextualising workplace POSH policy documentation',
          'Advisory support on the procedural constitution of an Internal Committee (IC)',
          'Guidance on mandatory display notices and statutory workplace awareness requirements',
          'Orientation on procedural steps for documenting and addressing complaints in accordance with guidelines',
          'Assistance with preparing annual POSH activity summary documentation'
        ],
        disclaimer: 'Matters relating to workplace sexual harassment policies and complaint support require confidential handling. In accordance with statutory safeguarding considerations, POSH requests are processed exclusively through our dedicated discreet follow-up route and are never accepted through generic public forms.'
      },
      {
        id: 'manpower-supply',
        title: 'Manpower Supply',
        shortTitle: 'Manpower Supply',
        path: '/services/manpower-supply',
        isComingSoon: false,
        summary: 'Assistance with staffing requirements, workforce quantities, roles, locations and durations.',
        description: 'Assistance with staffing requirements, workforce quantities, roles, locations and durations.',
        covers: [
          'Assessment of enterprise staffing quantities, technical roles, and operational shift requirements',
          'Assistance with sourcing skilled, semi-skilled, and administrative personnel',
          'Deployment planning based on specified project locations, durations, and rosters',
          'Coordination of workforce onboarding records and compliance documentation',
          'Ongoing liaison regarding staffing allocation and deployment adjustments'
        ]
      },
      {
        id: 'agreement-drafting',
        title: 'Agreement Drafting',
        shortTitle: 'Agreement Drafting',
        path: '/services/agreement-drafting',
        isComingSoon: false,
        summary: 'Assistance with business, employment and service-related agreement preparation or review.',
        description: 'Assistance with business, employment and service-related agreement preparation or review.',
        covers: [
          'Assistance with drafting employment contracts, offer letters, and non-disclosure terms',
          'Preparation of vendor, contractor, and third-party service provider agreements',
          'Review of standard commercial agreement clauses and scope definitions',
          'Drafting consultancy agreements, retainership terms, and service level guidelines',
          'Document formatting and version collation based on customer specifications'
        ]
      },
    ],
  },
  {
    id: 'posh-compliance',
    letter: 'D',
    title: 'POSH Compliance',
    shortTitle: 'POSH Compliance',
    path: '/services#posh-compliance',
    isComingSoon: false,
    requiresDedicatedRoute: false,
    enquiryPath: '/services/posh-compliance/enquiry',
    description: 'Comprehensive Prevention of Sexual Harassment (POSH) compliance, documentation, committee constitution, policy formulation, training workshops, and annual reporting for commercial organisations.',
    items: [
      {
        id: 'posh-policy-making',
        title: 'POSH Policy Making',
        shortTitle: 'Policy Making',
        path: '/services/posh-compliance/policy-making',
        enquiryPath: '/services/posh-compliance/enquiry?service=POSH%20Policy%20Making',
        isComingSoon: false,
        requiresDedicatedRoute: false,
        summary: 'Drafting and customising tailored workplace POSH policies aligned with statutory requirements.',
        description: 'Assistance with formulating comprehensive workplace Prevention of Sexual Harassment policies tailored to your organizational structure, workforce demographics, and operational model.',
        covers: [
          'Formulation of formal workplace POSH policy documentation and definitions',
          'Clear outline of employee rights, responsibilities, and procedural redressal frameworks',
          'Guidance on establishing complaint submission protocols and confidentiality assurances',
          'Alignment with current statutory guidelines and employment regulations',
          'Periodic review and updates to existing company POSH documentation'
        ]
      },
      {
        id: 'posh-annual-return-filing',
        title: 'Annual Return Filing',
        shortTitle: 'Annual Return Filing',
        path: '/services/posh-compliance/annual-return-filing',
        enquiryPath: '/services/posh-compliance/enquiry?service=Annual%20Return%20Filing',
        isComingSoon: false,
        requiresDedicatedRoute: false,
        summary: 'Preparation and filing assistance for mandatory annual POSH statutory returns with the District Officer.',
        description: 'Structured guidance in compiling, reviewing, and filing annual POSH statutory returns under Section 21 and Section 22 of the POSH Act, including Internal Committee (IC) annual report summaries and employer disclosures.',
        covers: [
          'Compilation of annual Internal Committee (IC) report data and statutory disclosures',
          'Preparation of annual POSH return documentation in accordance with statutory formats',
          'Guidance on submission timelines and filing procedures with the District Officer',
          'Assistance with employer Board/annual report POSH disclosure requirements',
          'Systematic archiving of filing receipts and compliance records'
        ]
      },
      {
        id: 'posh-compliance-audit',
        title: 'POSH Compliances',
        shortTitle: 'POSH Compliances',
        path: '/services/posh-compliance/statutory-compliance',
        enquiryPath: '/services/posh-compliance/enquiry?service=POSH%20Compliances',
        isComingSoon: false,
        requiresDedicatedRoute: false,
        summary: 'End-to-end statutory compliance advisory, Internal Committee (IC) constitution, and mandate tracking.',
        description: 'Comprehensive compliance guidance covering Internal Committee (IC) constitution, external member advisory, procedural compliance tracking, and governance support for employers.',
        covers: [
          'Procedural guidance on constituting the mandatory Internal Committee (IC)',
          'Role definition and tenure planning for presiding officers and committee members',
          'Documentation of committee constitution orders and internal records',
          'Advisory on IC quorum rules, conciliation, and inquiry timelines',
          'Ongoing compliance audits and documentation verification'
        ]
      },
      {
        id: 'posh-notice-replies',
        title: 'Reply to Notices and Communication with the Department',
        shortTitle: 'Reply to Notices & Dept Liaison',
        path: '/services/posh-compliance/notice-replies',
        enquiryPath: '/services/posh-compliance/enquiry?service=Reply%20to%20Notices%20and%20Communication%20with%20the%20Department',
        isComingSoon: false,
        requiresDedicatedRoute: false,
        summary: 'Assistance in reviewing and responding to regulatory notices and department correspondence.',
        description: 'Professional guidance in understanding, drafting structured responses to, and maintaining procedural records for notices or queries received from government departments or inspection authorities.',
        covers: [
          'Review of department notices, inspection queries, and statutory correspondence',
          'Collation of supporting compliance registers, policy copies, and committee records',
          'Drafting fact-based, professional written replies to regulatory authorities',
          'Advisory on procedural timelines, hearings, and compliance representation',
          'Systematic record-keeping of departmental communications and receipts'
        ]
      },
      {
        id: 'posh-posters',
        title: 'POSH Posters',
        shortTitle: 'POSH Posters',
        path: '/services/posh-compliance/posters',
        enquiryPath: '/services/posh-compliance/enquiry?service=POSH%20Posters',
        isComingSoon: false,
        requiresDedicatedRoute: false,
        summary: 'Design and guidance on mandatory statutory awareness notices and workplace display posters.',
        description: 'Guidance on drafting and displaying statutory POSH awareness notices, committee details, and complaint procedures in prominent workplace locations as required by law.',
        covers: [
          'Design and formatting of statutory workplace notice boards and awareness posters',
          'Display of current Internal Committee member contact details and email channels',
          'Bilingual and multilingual formatting options for diverse workforce locations',
          'Strategic placement advisory across office premises, reception areas, and factory floors',
          'Digital notices format guidance for remote or hybrid team intranets'
        ]
      },
      {
        id: 'posh-training-guidance',
        title: 'POSH Training and Guidance to Organisations',
        shortTitle: 'Training & Guidance',
        path: '/services/posh-compliance/training-guidance',
        enquiryPath: '/services/posh-compliance/enquiry?service=POSH%20Training%20and%20Guidance%20to%20Organisations',
        isComingSoon: false,
        requiresDedicatedRoute: false,
        summary: 'Workplace awareness sessions, manager orientations, and Internal Committee skill workshops.',
        description: 'Structured training modules and orientation guidance designed to sensitize employees, guide managers, and equip Internal Committee members with procedural knowledge for fair handling.',
        covers: [
          'Employee awareness sessions on workplace rights, boundaries, and reporting channels',
          'Specialized orientation for Internal Committee (IC) members on inquiry procedures',
          'Managerial workshops on maintaining a respectful and compliant work environment',
          'Guidance on conducting neutral, confidential, and unbiased inquiry processes',
          'Provision of training documentation and attendance logs for statutory records'
        ]
      },
      {
        id: 'posh-she-box-registration',
        title: 'SHE BOX Registration',
        shortTitle: 'SHE BOX Registration',
        path: '/services/posh-compliance/she-box-registration',
        enquiryPath: '/services/posh-compliance/enquiry?service=SHE%20BOX%20Registration',
        isComingSoon: false,
        requiresDedicatedRoute: false,
        summary: 'Assistance with organisational registration and onboarding on the Government of India\'s SHe-Box portal, including guidance on registration requirements and relevant organisational information.',
        description: 'Assistance with organisational registration and onboarding on the Government of India\'s SHe-Box portal, including guidance on registration requirements and relevant organisational information.',
        covers: [
          'Guidance on organisational eligibility and onboarding requirements for the SHe-Box portal',
          'Assistance with compiling Internal Committee (IC) and nodal officer details for portal entry',
          'Step-by-step procedural support for completing organisational profile registration',
          'Review of workplace and branch information prior to portal submission',
          'Guidance on keeping Internal Committee details updated on the portal'
        ]
      }
    ],
  },
];

/**
 * Return a flat array of active services for dropdowns and enquiry selection
 * Excludes services requiring dedicated confidential routing (e.g. POSH)
 */
export function getActiveServicesList() {
  const list = [];
  for (const cat of serviceCategories) {
    if (cat.isComingSoon) continue;
    for (const item of cat.items) {
      if (item.isComingSoon || item.requiresDedicatedRoute) continue;
      if (item.children && item.children.length > 0) {
        for (const child of item.children) {
          if (!child.isComingSoon && !child.requiresDedicatedRoute) {
            list.push({
              id: child.id,
              title: `${item.title}: ${child.title}${child.fullName ? ` (${child.fullName})` : ''}`,
              shortTitle: `${item.title} — ${child.title}`,
              categoryTitle: cat.title,
              categoryId: cat.id,
              path: child.path,
            });
          }
        }
      } else {
        list.push({
          id: item.id,
          title: item.title,
          shortTitle: item.title,
          categoryTitle: cat.title,
          categoryId: cat.id,
          path: item.path,
        });
      }
    }
  }
  return list;
}

/**
 * Helper function to find service info by slug or id
 */
export function findServiceByPath(pathname) {
  if (!pathname) return null;
  // Normalize alias paths like /services/payroll-management to /services/payroll
  const normalizedPath = pathname === '/services/payroll-management' ? '/services/payroll' : pathname;

  for (const cat of serviceCategories) {
    for (const item of cat.items) {
      if (item.path === normalizedPath) {
        return { item, category: cat, isChild: false };
      }
      if (item.children) {
        for (const child of item.children) {
          if (child.path === normalizedPath) {
            return { item: child, parentItem: item, category: cat, isChild: true };
          }
        }
      }
    }
  }
  return null;
}

/**
 * Helper to find service by its unique id
 */
export function findServiceById(id) {
  if (!id) return null;
  // Normalize aliases like payroll-management to payroll
  const normalizedId = id === 'payroll-management' ? 'payroll' : id;

  for (const cat of serviceCategories) {
    for (const item of cat.items) {
      if (item.id === normalizedId) {
        return { item, category: cat, isChild: false };
      }
      if (item.children) {
        for (const child of item.children) {
          if (child.id === normalizedId) {
            return { item: child, parentItem: item, category: cat, isChild: true };
          }
        }
      }
    }
  }
  return null;
}
