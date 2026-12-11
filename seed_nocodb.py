import json
import os
import random
import urllib.request
import urllib.error
from datetime import date, timedelta

BASE_URL = os.environ.get("NOCO_URL", "http://localhost:8080").rstrip("/")
EMAIL = os.environ.get("NOCO_EMAIL", "nascarsayan@gmail.com")
PASSWORD = os.environ.get("NOCO_PASS", "")

random.seed(42)


def api(method, path, body=None, token=None):
    url = f"{BASE_URL}{path}"
    data = json.dumps(body).encode("utf-8") if body is not None else None
    headers = {"Content-Type": "application/json"}
    if token:
        headers["xc-auth"] = token
    req = urllib.request.Request(url, data=data, headers=headers, method=method)
    try:
        with urllib.request.urlopen(req, timeout=30) as resp:
            raw = resp.read().decode("utf-8")
            return json.loads(raw) if raw else {}
    except urllib.error.HTTPError as e:
        err_body = e.read().decode("utf-8", errors="replace")
        raise RuntimeError(f"HTTP {e.code} {method} {path}: {err_body}") from e


def signin():
    res = api("POST", "/api/v1/auth/user/signin", {"email": EMAIL, "password": PASSWORD})
    return res["token"]


def select_options(items):
    colors = [
        "#cfdafe", "#d0f1fd", "#c2f5e9", "#d1f7c4", "#ffeab6",
        "#fee2d5", "#ffdce5", "#ffdaf6", "#ede2fe", "#eeeeee",
    ]
    return {
        "options": [
            {"title": title, "color": colors[i % len(colors)]}
            for i, title in enumerate(items)
        ]
    }


def main():
    token = signin()
    print("Signed in successfully.")

    # Check if base already exists
    bases = api("GET", "/api/v2/meta/bases", token=token).get("list", [])
    existing = next((b for b in bases if b["title"] == "Enterprise Operations Hub"), None)
    if existing:
        print(f"Deleting previous 'Enterprise Operations Hub' ({existing['id']}) for a clean seed...")
        api("DELETE", f"/api/v2/meta/bases/{existing['id']}", token=token)

    base = api("POST", "/api/v2/meta/bases", {"title": "Enterprise Operations Hub"}, token=token)
    base_id = base["id"]
    print(f"Created Base: {base['title']} ({base_id})")

    # 1. Create Tables with core scalar columns
    table_defs = [
        {
            "table_name": "departments",
            "title": "Departments",
            "columns": [
                {"title": "Name", "uidt": "SingleLineText", "pv": True},
                {"title": "Code", "uidt": "SingleLineText"},
                {"title": "Cost_Center", "uidt": "SingleLineText"},
                {"title": "Annual_Budget", "uidt": "Currency", "meta": {"currency_locale": "en-US", "currency_code": "USD"}},
                {"title": "Headcount_Cap", "uidt": "Number"},
                {"title": "Region", "uidt": "SingleSelect", "colOptions": select_options(["North America", "EMEA", "APAC", "Global"])},
            ],
        },
        {
            "table_name": "employees",
            "title": "Employees",
            "columns": [
                {"title": "Full_Name", "uidt": "SingleLineText", "pv": True},
                {"title": "Email", "uidt": "Email"},
                {"title": "Role", "uidt": "SingleSelect", "colOptions": select_options(["VP", "Director", "Engineering Manager", "Staff Engineer", "Senior Engineer", "Product Manager", "Designer", "SRE", "Solutions Architect", "Account Executive"])},
                {"title": "Level", "uidt": "SingleSelect", "colOptions": select_options(["L3", "L4", "L5", "L6", "L7", "L8"])},
                {"title": "Annual_Salary", "uidt": "Currency", "meta": {"currency_locale": "en-US", "currency_code": "USD"}},
                {"title": "Hire_Date", "uidt": "Date"},
                {"title": "Active", "uidt": "Checkbox"},
                {"title": "Skills", "uidt": "MultiSelect", "colOptions": select_options(["Python", "TypeScript", "Go", "PostgreSQL", "Kubernetes", "React", "Terraform", "Distributed Systems", "ML/AI", "Product Strategy", "Figma"])},
            ],
        },
        {
            "table_name": "clients",
            "title": "Clients",
            "columns": [
                {"title": "Company_Name", "uidt": "SingleLineText", "pv": True},
                {"title": "Industry", "uidt": "SingleSelect", "colOptions": select_options(["FinTech", "HealthTech", "E-Commerce", "AI/ML", "Logistics", "Enterprise SaaS", "Cybersecurity"])},
                {"title": "Tier", "uidt": "SingleSelect", "colOptions": select_options(["Strategic", "Enterprise", "Growth"])},
                {"title": "Website", "uidt": "URL"},
                {"title": "Primary_Contact", "uidt": "SingleLineText"},
                {"title": "Contact_Email", "uidt": "Email"},
                {"title": "ARR", "uidt": "Currency", "meta": {"currency_locale": "en-US", "currency_code": "USD"}},
                {"title": "NPS_Rating", "uidt": "Rating"},
                {"title": "Region", "uidt": "SingleSelect", "colOptions": select_options(["North America", "EMEA", "APAC"])},
            ],
        },
        {
            "table_name": "contracts",
            "title": "Contracts",
            "columns": [
                {"title": "Contract_Code", "uidt": "SingleLineText", "pv": True},
                {"title": "Status", "uidt": "SingleSelect", "colOptions": select_options(["Draft", "Active", "Renewal_Pending", "Expired"])},
                {"title": "SLA_Tier", "uidt": "SingleSelect", "colOptions": select_options(["Platinum_99.99%", "Gold_99.95%", "Silver_99.9%"])},
                {"title": "Start_Date", "uidt": "Date"},
                {"title": "End_Date", "uidt": "Date"},
                {"title": "Total_Value", "uidt": "Currency", "meta": {"currency_locale": "en-US", "currency_code": "USD"}},
                {"title": "Auto_Renew", "uidt": "Checkbox"},
            ],
        },
        {
            "table_name": "projects",
            "title": "Projects",
            "columns": [
                {"title": "Project_Name", "uidt": "SingleLineText", "pv": True},
                {"title": "Code", "uidt": "SingleLineText"},
                {"title": "Status", "uidt": "SingleSelect", "colOptions": select_options(["Planning", "Active", "At_Risk", "On_Hold", "Completed"])},
                {"title": "Priority", "uidt": "SingleSelect", "colOptions": select_options(["P0_Critical", "P1_High", "P2_Medium", "P3_Low"])},
                {"title": "Start_Date", "uidt": "Date"},
                {"title": "Target_Date", "uidt": "Date"},
                {"title": "Budget", "uidt": "Currency", "meta": {"currency_locale": "en-US", "currency_code": "USD"}},
                {"title": "Completion_Pct", "uidt": "Percent"},
            ],
        },
        {
            "table_name": "project_assignments",
            "title": "Project_Assignments",
            "columns": [
                {"title": "Assignment_Key", "uidt": "SingleLineText", "pv": True},
                {"title": "Role_On_Project", "uidt": "SingleSelect", "colOptions": select_options(["Tech_Lead", "Backend_Eng", "Frontend_Eng", "Infra_SRE", "PM", "QA_Lead", "Architect"])},
                {"title": "Allocation_Pct", "uidt": "Percent"},
                {"title": "Hourly_Rate", "uidt": "Currency", "meta": {"currency_locale": "en-US", "currency_code": "USD"}},
                {"title": "Billable", "uidt": "Checkbox"},
            ],
        },
        {
            "table_name": "tasks",
            "title": "Tasks",
            "columns": [
                {"title": "Title", "uidt": "SingleLineText", "pv": True},
                {"title": "Status", "uidt": "SingleSelect", "colOptions": select_options(["Backlog", "Todo", "In_Progress", "In_Review", "Blocked", "Done"])},
                {"title": "Priority", "uidt": "SingleSelect", "colOptions": select_options(["Urgent", "High", "Medium", "Low"])},
                {"title": "Story_Points", "uidt": "Number"},
                {"title": "Estimated_Hours", "uidt": "Decimal"},
                {"title": "Actual_Hours", "uidt": "Decimal"},
                {"title": "Due_Date", "uidt": "Date"},
                {"title": "Tags", "uidt": "MultiSelect", "colOptions": select_options(["Backend", "Frontend", "Infra", "Security", "Bug", "Feature", "TechDebt", "Performance"])},
            ],
        },
        {
            "table_name": "products",
            "title": "Products",
            "columns": [
                {"title": "SKU", "uidt": "SingleLineText", "pv": True},
                {"title": "Product_Name", "uidt": "SingleLineText"},
                {"title": "Category", "uidt": "SingleSelect", "colOptions": select_options(["Cloud_Platform", "API_Addon", "Support_Pack", "Security_Suite", "Consulting_Pack"])},
                {"title": "Unit_Price", "uidt": "Currency", "meta": {"currency_locale": "en-US", "currency_code": "USD"}},
                {"title": "Billing_Cycle", "uidt": "SingleSelect", "colOptions": select_options(["Monthly", "Annual", "One_Time"])},
                {"title": "Active", "uidt": "Checkbox"},
            ],
        },
        {
            "table_name": "invoices",
            "title": "Invoices",
            "columns": [
                {"title": "Invoice_Number", "uidt": "SingleLineText", "pv": True},
                {"title": "Issue_Date", "uidt": "Date"},
                {"title": "Due_Date", "uidt": "Date"},
                {"title": "Status", "uidt": "SingleSelect", "colOptions": select_options(["Draft", "Sent", "Paid", "Overdue", "Void"])},
                {"title": "Tax_Rate_Pct", "uidt": "Percent"},
                {"title": "Notes", "uidt": "LongText"},
            ],
        },
        {
            "table_name": "invoice_line_items",
            "title": "Invoice_Line_Items",
            "columns": [
                {"title": "Line_Description", "uidt": "SingleLineText", "pv": True},
                {"title": "Quantity", "uidt": "Number"},
                {"title": "Unit_Price", "uidt": "Currency", "meta": {"currency_locale": "en-US", "currency_code": "USD"}},
                {"title": "Discount_Pct", "uidt": "Percent"},
                {"title": "Line_Total", "uidt": "Currency", "meta": {"currency_locale": "en-US", "currency_code": "USD"}},
            ],
        },
        {
            "table_name": "support_tickets",
            "title": "Support_Tickets",
            "columns": [
                {"title": "Ticket_Key", "uidt": "SingleLineText", "pv": True},
                {"title": "Subject", "uidt": "SingleLineText"},
                {"title": "Severity", "uidt": "SingleSelect", "colOptions": select_options(["Sev1_Outage", "Sev2_Degraded", "Sev3_Normal", "Sev4_Question"])},
                {"title": "Status", "uidt": "SingleSelect", "colOptions": select_options(["Open", "Investigating", "Waiting_Customer", "Resolved", "Closed"])},
                {"title": "Created_At", "uidt": "DateTime"},
                {"title": "CSAT_Rating", "uidt": "Rating"},
            ],
        },
    ]

    tables = {}
    for td in table_defs:
        t = api("POST", f"/api/v2/meta/bases/{base_id}/tables", td, token=token)
        tables[t["title"]] = t
        print(f"  Created table: {t['title']} ({t['id']})")

    def refresh_table(name):
        t = api("GET", f"/api/v2/meta/tables/{tables[name]['id']}", token=token)
        tables[name] = t
        return t

    def get_col(tbl_name, col_title):
        t = tables[tbl_name]
        return next(c for c in t["columns"] if c["title"] == col_title)

    def create_link(parent_tbl, child_tbl, link_type, parent_col_title, child_col_title=None):
        p_id = tables[parent_tbl]["id"]
        c_id = tables[child_tbl]["id"]
        before_child_cols = {c["id"] for c in refresh_table(child_tbl)["columns"]}
        res = api(
            "POST",
            f"/api/v2/meta/tables/{p_id}/columns",
            {
                "uidt": "LinkToAnotherRecord",
                "title": parent_col_title,
                "parentId": p_id,
                "childId": c_id,
                "type": link_type,
            },
            token=token,
        )
        refresh_table(parent_tbl)
        c_tbl = refresh_table(child_tbl)
        new_cols = [
            c for c in c_tbl["columns"]
            if c["id"] not in before_child_cols and c["uidt"] in ("LinkToAnotherRecord", "Links")
        ]
        if child_col_title and new_cols:
            sym = new_cols[0]
            if sym["title"] != child_col_title:
                api(
                    "PATCH",
                    f"/api/v2/meta/columns/{sym['id']}",
                    {"title": child_col_title},
                    token=token,
                )
                refresh_table(child_tbl)
        print(f"  Link ({link_type}): {parent_tbl}.{parent_col_title} <-> {child_tbl}.{child_col_title or 'auto'}")

    print("\nCreating Entity Relationships...")
    # Departments 1:M Employees, Projects, Products
    create_link("Departments", "Employees", "hm", "Employees", "Department")
    create_link("Departments", "Projects", "hm", "Projects", "Department")
    create_link("Departments", "Products", "hm", "Owned_Products", "Owner_Department")

    # Employees self-referential Manager <-> Direct_Reports
    create_link("Employees", "Employees", "hm", "Direct_Reports", "Manager")

    # Employees 1:M Clients (Account_Owner), Contracts (Signed_By), Projects (Project_Lead), Tasks (Assignee), Project_Assignments, Support_Tickets
    create_link("Employees", "Clients", "hm", "Owned_Clients", "Account_Owner")
    create_link("Employees", "Contracts", "hm", "Signed_Contracts", "Signed_By")
    create_link("Employees", "Projects", "hm", "Led_Projects", "Project_Lead")
    create_link("Employees", "Tasks", "hm", "Assigned_Tasks", "Assignee")
    create_link("Employees", "Project_Assignments", "hm", "Project_Assignments", "Employee")
    create_link("Employees", "Support_Tickets", "hm", "Assigned_Tickets", "Assigned_Engineer")

    # Clients 1:M Contracts, Projects, Invoices, Support_Tickets
    create_link("Clients", "Contracts", "hm", "Contracts", "Client")
    create_link("Clients", "Projects", "hm", "Projects", "Client")
    create_link("Clients", "Invoices", "hm", "Invoices", "Client")
    create_link("Clients", "Support_Tickets", "hm", "Support_Tickets", "Client")

    # Contracts 1:M Invoices
    create_link("Contracts", "Invoices", "hm", "Invoices", "Contract")

    # Projects 1:M Tasks, Project_Assignments, Support_Tickets
    create_link("Projects", "Tasks", "hm", "Tasks", "Project")
    create_link("Projects", "Project_Assignments", "hm", "Assignments", "Project")
    create_link("Projects", "Support_Tickets", "hm", "Support_Tickets", "Related_Project")

    # Tasks self-referential M:M (Dependencies: Blocks <-> Blocked_By)
    create_link("Tasks", "Tasks", "mm", "Blocked_By", "Blocks")

    # Invoices 1:M Invoice_Line_Items
    create_link("Invoices", "Invoice_Line_Items", "hm", "Line_Items", "Invoice")

    # Products 1:M Invoice_Line_Items
    create_link("Products", "Invoice_Line_Items", "hm", "Invoice_Lines", "Product")

    # 3. Create Lookup, Rollup & Formula columns
    print("\nCreating Lookups, Rollups, and Formulas...")

    def create_lookup(tbl_name, title, relation_col_title, target_tbl_name, target_col_title):
        t_id = tables[tbl_name]["id"]
        rel_col = get_col(tbl_name, relation_col_title)
        tgt_col = get_col(target_tbl_name, target_col_title)
        api(
            "POST",
            f"/api/v2/meta/tables/{t_id}/columns",
            {
                "uidt": "Lookup",
                "title": title,
                "fk_relation_column_id": rel_col["id"],
                "fk_lookup_column_id": tgt_col["id"],
            },
            token=token,
        )
        refresh_table(tbl_name)
        print(f"  Lookup: {tbl_name}.{title} -> {target_tbl_name}.{target_col_title}")

    def create_rollup(tbl_name, title, relation_col_title, target_tbl_name, target_col_title, fn):
        t_id = tables[tbl_name]["id"]
        rel_col = get_col(tbl_name, relation_col_title)
        tgt_col = get_col(target_tbl_name, target_col_title)
        api(
            "POST",
            f"/api/v2/meta/tables/{t_id}/columns",
            {
                "uidt": "Rollup",
                "title": title,
                "fk_relation_column_id": rel_col["id"],
                "fk_rollup_column_id": tgt_col["id"],
                "rollup_function": fn,
            },
            token=token,
        )
        refresh_table(tbl_name)
        print(f"  Rollup ({fn}): {tbl_name}.{title} -> {target_tbl_name}.{target_col_title}")

    # Rollups & Lookups on Departments
    create_rollup("Departments", "Headcount", "Employees", "Employees", "Full_Name", "count")
    create_rollup("Departments", "Total_Payroll", "Employees", "Employees", "Annual_Salary", "sum")
    create_rollup("Departments", "Active_Projects_Budget", "Projects", "Projects", "Budget", "sum")

    # Rollups & Lookups on Employees
    create_lookup("Employees", "Department_Name", "Department", "Departments", "Name")
    create_rollup("Employees", "Assigned_Task_Count", "Assigned_Tasks", "Tasks", "Title", "count")
    create_rollup("Employees", "Total_Allocation_Pct", "Project_Assignments", "Project_Assignments", "Allocation_Pct", "sum")

    # Rollups on Clients
    create_rollup("Clients", "Total_Contract_Value", "Contracts", "Contracts", "Total_Value", "sum")
    create_rollup("Clients", "Project_Count", "Projects", "Projects", "Project_Name", "count")
    create_rollup("Clients", "Ticket_Count", "Support_Tickets", "Support_Tickets", "Ticket_Key", "count")

    # Lookups & Rollups on Projects
    create_lookup("Projects", "Client_Tier", "Client", "Clients", "Tier")
    create_rollup("Projects", "Total_Story_Points", "Tasks", "Tasks", "Story_Points", "sum")
    create_rollup("Projects", "Total_Actual_Hours", "Tasks", "Tasks", "Actual_Hours", "sum")
    create_rollup("Projects", "Team_Members", "Assignments", "Project_Assignments", "Assignment_Key", "count")

    # Lookups & Rollups on Invoices
    create_lookup("Invoices", "Client_Name", "Client", "Clients", "Company_Name")
    create_rollup("Invoices", "Subtotal_Amount", "Line_Items", "Invoice_Line_Items", "Line_Total", "sum")
    create_rollup("Invoices", "Line_Item_Count", "Line_Items", "Invoice_Line_Items", "Line_Description", "count")

    # 4. Seed realistic data
    print("\nSeeding records...")

    def insert_records(tbl_name, rows):
        t_id = tables[tbl_name]["id"]
        created = api("POST", f"/api/v2/tables/{t_id}/records", rows, token=token)
        if isinstance(created, dict) and "list" in created:
            created = created["list"]
        print(f"  Inserted {len(created)} rows into {tbl_name}")
        return created

    def link_records(src_tbl, link_col_title, src_id, target_ids):
        t_id = tables[src_tbl]["id"]
        col_id = get_col(src_tbl, link_col_title)["id"]
        payload = [{"Id": tid} for tid in target_ids]
        api("POST", f"/api/v2/tables/{t_id}/links/{col_id}/records/{src_id}", payload, token=token)

    # Departments (6)
    dept_rows = [
        {"Name": "Platform Engineering", "Code": "ENG-PLT", "Cost_Center": "CC-101", "Annual_Budget": 4200000, "Headcount_Cap": 30, "Region": "Global"},
        {"Name": "AI & Data Science", "Code": "ENG-AI", "Cost_Center": "CC-102", "Annual_Budget": 3100000, "Headcount_Cap": 20, "Region": "North America"},
        {"Name": "Cloud Infrastructure & SRE", "Code": "OPS-SRE", "Cost_Center": "CC-201", "Annual_Budget": 2800000, "Headcount_Cap": 18, "Region": "Global"},
        {"Name": "Product & Design", "Code": "PRD-UX", "Cost_Center": "CC-301", "Annual_Budget": 1900000, "Headcount_Cap": 15, "Region": "EMEA"},
        {"Name": "Enterprise Solutions", "Code": "SOL-ENT", "Cost_Center": "CC-401", "Annual_Budget": 2400000, "Headcount_Cap": 22, "Region": "North America"},
        {"Name": "Customer Reliability", "Code": "SUP-REL", "Cost_Center": "CC-501", "Annual_Budget": 1500000, "Headcount_Cap": 16, "Region": "APAC"},
    ]
    depts = insert_records("Departments", dept_rows)

    # Employees (24)
    emp_specs = [
        ("Elena Vance", "elena.vance@globaltech.io", "VP", "L8", 295000, "2019-03-11", True, ["Product Strategy", "Distributed Systems"], 0),
        ("Marcus Chen", "marcus.chen@globaltech.io", "Director", "L7", 245000, "2020-01-15", True, ["Go", "Kubernetes", "Distributed Systems"], 0),
        ("Priya Nair", "priya.nair@globaltech.io", "Director", "L7", 240000, "2020-06-01", True, ["Python", "ML/AI", "PostgreSQL"], 1),
        ("David Kowalski", "david.kowalski@globaltech.io", "Director", "L7", 230000, "2020-09-14", True, ["Terraform", "Kubernetes", "Go"], 2),
        ("Sofia Lindqvist", "sofia.lindqvist@globaltech.io", "Director", "L7", 225000, "2021-02-08", True, ["Figma", "Product Strategy", "React"], 3),
        ("Julian Brooks", "julian.brooks@globaltech.io", "Director", "L7", 235000, "2019-11-20", True, ["Product Strategy", "PostgreSQL"], 4),
        ("Amina Al-Mansoor", "amina.mansoor@globaltech.io", "Engineering Manager", "L6", 205000, "2021-05-10", True, ["Python", "TypeScript", "PostgreSQL"], 0),
        ("Lucas Ferreira", "lucas.ferreira@globaltech.io", "Staff Engineer", "L6", 210000, "2021-07-19", True, ["Go", "Distributed Systems", "Kubernetes"], 0),
        ("Hannah O'Connor", "hannah.oconnor@globaltech.io", "Senior Engineer", "L5", 172000, "2022-03-01", True, ["TypeScript", "React", "PostgreSQL"], 0),
        ("Kenji Takahashi", "kenji.takahashi@globaltech.io", "Senior Engineer", "L5", 176000, "2022-04-18", True, ["Go", "Python", "PostgreSQL"], 0),
        ("Nadia Petrova", "nadia.petrova@globaltech.io", "Staff Engineer", "L6", 215000, "2021-08-23", True, ["Python", "ML/AI", "Distributed Systems"], 1),
        ("Omar Farooq", "omar.farooq@globaltech.io", "Senior Engineer", "L5", 178000, "2022-06-13", True, ["Python", "ML/AI", "TypeScript"], 1),
        ("Claire Beaumont", "claire.beaumont@globaltech.io", "Senior Engineer", "L5", 170000, "2023-01-09", True, ["Python", "PostgreSQL"], 1),
        ("Rohan Deshmukh", "rohan.deshmukh@globaltech.io", "SRE", "L5", 168000, "2022-02-14", True, ["Kubernetes", "Terraform", "Go"], 2),
        ("Megan Gallagher", "megan.gallagher@globaltech.io", "SRE", "L4", 145000, "2023-05-22", True, ["Kubernetes", "Terraform", "Python"], 2),
        ("Tariq Hassan", "tariq.hassan@globaltech.io", "Product Manager", "L5", 165000, "2022-08-01", True, ["Product Strategy", "Figma"], 3),
        ("Mei-Ling Zhou", "meiling.zhou@globaltech.io", "Designer", "L5", 158000, "2022-09-12", True, ["Figma", "React", "TypeScript"], 3),
        ("Victor Alvarez", "victor.alvarez@globaltech.io", "Solutions Architect", "L6", 195000, "2021-10-04", True, ["PostgreSQL", "Kubernetes", "Python"], 4),
        ("Rachel Goldstein", "rachel.goldstein@globaltech.io", "Account Executive", "L5", 160000, "2022-11-07", True, ["Product Strategy"], 4),
        ("Samuel Adeyemi", "samuel.adeyemi@globaltech.io", "Account Executive", "L5", 155000, "2023-02-20", True, ["Product Strategy"], 4),
        ("Ananya Sharma", "ananya.sharma@globaltech.io", "SRE", "L5", 162000, "2022-07-11", True, ["Python", "Kubernetes", "PostgreSQL"], 5),
        ("Liam Campbell", "liam.campbell@globaltech.io", "Senior Engineer", "L4", 142000, "2023-08-14", True, ["TypeScript", "Python", "PostgreSQL"], 5),
        ("Chloe Martin", "chloe.martin@globaltech.io", "Designer", "L4", 138000, "2024-01-15", True, ["Figma", "React"], 3),
        ("Noah Lindholm", "noah.lindholm@globaltech.io", "Senior Engineer", "L4", 148000, "2024-03-04", True, ["Go", "TypeScript"], 0),
    ]
    emp_rows = [
        {
            "Full_Name": e[0], "Email": e[1], "Role": e[2], "Level": e[3],
            "Annual_Salary": e[4], "Hire_Date": e[5], "Active": e[6], "Skills": e[7],
        }
        for e in emp_specs
    ]
    emps = insert_records("Employees", emp_rows)

    # Link Employees -> Department and Manager hierarchy
    for i, e in enumerate(emp_specs):
        dept_id = depts[e[8]]["Id"]
        link_records("Employees", "Department", emps[i]["Id"], [dept_id])
        # Manager hierarchy: Directors report to Elena (0), ICs/EMs report to their dept director
        if i in (1, 2, 3, 4, 5):
            link_records("Employees", "Manager", emps[i]["Id"], [emps[0]["Id"]])
        elif i > 5:
            mgr_idx = e[8] + 1 if e[8] < 5 else 3
            if e[8] == 0 and i > 6:
                mgr_idx = 6  # report to Amina (EM)
            link_records("Employees", "Manager", emps[i]["Id"], [emps[mgr_idx]["Id"]])

    # Clients (10)
    client_specs = [
        ("Meridian Financial Group", "FinTech", "Strategic", "https://meridianfin.example.com", "Katherine Pierce", "kpierce@meridianfin.example.com", 1450000, 5, "North America", 18),
        ("Helios BioLabs", "HealthTech", "Enterprise", "https://heliosbio.example.com", "Dr. Aris Thorne", "athorne@heliosbio.example.com", 820000, 4, "North America", 19),
        ("Nordic Freight Systems", "Logistics", "Enterprise", "https://nordicfreight.example.com", "Soren Lind", "slind@nordicfreight.example.com", 690000, 5, "EMEA", 18),
        ("Vanguard Retail Cloud", "E-Commerce", "Strategic", "https://vanguardretail.example.com", "Maya Lin", "mlin@vanguardretail.example.com", 1180000, 4, "APAC", 19),
        ("Sentinel CyberDefense", "Cybersecurity", "Enterprise", "https://sentinelcyber.example.com", "Derek Vance", "dvance@sentinelcyber.example.com", 740000, 5, "North America", 17),
        ("Aether Robotics AI", "AI/ML", "Growth", "https://aetherai.example.com", "Lina Park", "lpark@aetherai.example.com", 380000, 4, "APAC", 19),
        ("Celtic Payments Ltd", "FinTech", "Enterprise", "https://celticpay.example.com", "Sean Byrne", "sbyrne@celticpay.example.com", 610000, 3, "EMEA", 18),
        ("Apex Commerce Hub", "E-Commerce", "Growth", "https://apexhub.example.com", "Tessa Wright", "twright@apexhub.example.com", 295000, 4, "North America", 19),
        ("Kestrel Cloud Ops", "Enterprise SaaS", "Enterprise", "https://kestrelops.example.com", "Henrik Solberg", "hsolberg@kestrelops.example.com", 540000, 5, "EMEA", 17),
        ("Pulse MedTech", "HealthTech", "Growth", "https://pulsemed.example.com", "Nora Alvarez", "nalvarez@pulsemed.example.com", 310000, 4, "North America", 19),
    ]
    clients = insert_records(
        "Clients",
        [
            {
                "Company_Name": c[0], "Industry": c[1], "Tier": c[2], "Website": c[3],
                "Primary_Contact": c[4], "Contact_Email": c[5], "ARR": c[6],
                "NPS_Rating": c[7], "Region": c[8],
            }
            for c in client_specs
        ],
    )
    for i, c in enumerate(client_specs):
        link_records("Clients", "Account_Owner", clients[i]["Id"], [emps[c[9]]["Id"]])

    # Products (8)
    product_specs = [
        ("PLT-CORE-ENT", "GlobalTech Core Platform (Enterprise)", "Cloud_Platform", 12000, "Monthly", True, 0),
        ("AI-COPILOT-PRO", "Autonomous Workflow & AI Copilot", "API_Addon", 4500, "Monthly", True, 1),
        ("SEC-ZERO-TRUST", "Zero-Trust Audit & Compliance Pack", "Security_Suite", 3200, "Monthly", True, 2),
        ("SRE-SLA-PLAT", "24/7 Dedicated SRE & Platinum SLA", "Support_Pack", 6000, "Monthly", True, 2),
        ("API-EDGE-GW", "High-Throughput Edge API Gateway", "API_Addon", 2800, "Monthly", True, 0),
        ("UX-DESIGN-SYS", "White-Label UI Component Kit", "Cloud_Platform", 18000, "Annual", True, 3),
        ("ARCH-ONBOARD", "Enterprise Architecture Onboarding", "Consulting_Pack", 25000, "One_Time", True, 4),
        ("DATA-LAKE-SYNC", "Real-Time CDC Warehouse Connector", "API_Addon", 3500, "Monthly", True, 1),
    ]
    products = insert_records(
        "Products",
        [
            {
                "SKU": p[0], "Product_Name": p[1], "Category": p[2],
                "Unit_Price": p[3], "Billing_Cycle": p[4], "Active": p[5],
            }
            for p in product_specs
        ],
    )
    for i, p in enumerate(product_specs):
        link_records("Products", "Owner_Department", products[i]["Id"], [depts[p[6]]["Id"]])

    # Contracts (14)
    contract_specs = [
        ("CTR-2026-001", "Active", "Platinum_99.99%", "2026-01-01", "2027-12-31", 1450000, True, 0, 5),
        ("CTR-2026-002", "Active", "Gold_99.95%", "2026-02-01", "2027-01-31", 820000, True, 1, 5),
        ("CTR-2026-003", "Active", "Gold_99.95%", "2026-03-15", "2027-03-14", 690000, False, 2, 18),
        ("CTR-2026-004", "Active", "Platinum_99.99%", "2026-01-15", "2028-01-14", 1180000, True, 3, 5),
        ("CTR-2026-005", "Renewal_Pending", "Gold_99.95%", "2025-04-01", "2026-12-31", 740000, True, 4, 17),
        ("CTR-2026-006", "Active", "Silver_99.9%", "2026-05-01", "2027-04-30", 380000, False, 5, 19),
        ("CTR-2026-007", "Active", "Gold_99.95%", "2026-04-01", "2027-03-31", 610000, True, 6, 18),
        ("CTR-2026-008", "Active", "Silver_99.9%", "2026-06-01", "2027-05-31", 295000, False, 7, 19),
        ("CTR-2026-009", "Active", "Gold_99.95%", "2026-03-01", "2027-02-28", 540000, True, 8, 17),
        ("CTR-2026-010", "Draft", "Silver_99.9%", "2026-12-15", "2027-12-14", 310000, False, 9, 19),
        ("CTR-2025-011", "Expired", "Silver_99.9%", "2025-01-01", "2025-12-31", 420000, False, 0, 5),
        ("CTR-2026-012", "Active", "Platinum_99.99%", "2026-07-01", "2027-06-30", 240000, True, 3, 5),
    ]
    contracts = insert_records(
        "Contracts",
        [
            {
                "Contract_Code": c[0], "Status": c[1], "SLA_Tier": c[2],
                "Start_Date": c[3], "End_Date": c[4], "Total_Value": c[5], "Auto_Renew": c[6],
            }
            for c in contract_specs
        ],
    )
    for i, c in enumerate(contract_specs):
        link_records("Contracts", "Client", contracts[i]["Id"], [clients[c[7]]["Id"]])
        link_records("Contracts", "Signed_By", contracts[i]["Id"], [emps[c[8]]["Id"]])

    # Projects (14)
    project_specs = [
        ("Meridian Core Ledger Migration", "PRJ-MRD-01", "Active", "P0_Critical", "2026-02-01", "2026-12-20", 620000, 78, 0, 0, 7),
        ("Meridian Real-Time Fraud ML", "PRJ-MRD-02", "At_Risk", "P0_Critical", "2026-04-15", "2026-12-30", 410000, 54, 0, 1, 10),
        ("Helios Genomic Pipeline v2", "PRJ-HLS-01", "Active", "P1_High", "2026-03-01", "2027-01-31", 390000, 65, 1, 1, 2),
        ("Nordic Fleet Telemetry Mesh", "PRJ-NRD-01", "Active", "P1_High", "2026-05-01", "2027-02-15", 340000, 60, 2, 2, 13),
        ("Vanguard Global Checkout Edge", "PRJ-VNG-01", "Active", "P0_Critical", "2026-02-15", "2026-12-18", 580000, 88, 3, 0, 6),
        ("Vanguard Design System Refresh", "PRJ-VNG-02", "Completed", "P2_Medium", "2026-01-10", "2026-07-30", 195000, 100, 3, 3, 4),
        ("Sentinel Zero-Trust Gateway", "PRJ-SNT-01", "Active", "P1_High", "2026-04-01", "2027-01-15", 450000, 70, 4, 2, 3),
        ("Aether LLM Inference Cluster", "PRJ-AET-01", "At_Risk", "P0_Critical", "2026-06-01", "2026-12-28", 290000, 45, 5, 1, 10),
        ("Celtic SEPA Instant Rail", "PRJ-CLT-01", "Active", "P1_High", "2026-05-15", "2027-03-01", 315000, 52, 6, 0, 8),
        ("Apex Omnichannel Inventory", "PRJ-APX-01", "Planning", "P2_Medium", "2026-11-01", "2027-05-01", 210000, 15, 7, 4, 17),
        ("Kestrel Multi-Region Failover", "PRJ-KST-01", "Active", "P1_High", "2026-04-20", "2027-01-10", 330000, 74, 8, 2, 13),
        ("Pulse HIPAA Vault Portal", "PRJ-PLS-01", "On_Hold", "P3_Low", "2026-07-01", "2027-04-01", 180000, 25, 9, 3, 15),
    ]
    projects = insert_records(
        "Projects",
        [
            {
                "Project_Name": p[0], "Code": p[1], "Status": p[2], "Priority": p[3],
                "Start_Date": p[4], "Target_Date": p[5], "Budget": p[6], "Completion_Pct": p[7],
            }
            for p in project_specs
        ],
    )
    for i, p in enumerate(project_specs):
        link_records("Projects", "Client", projects[i]["Id"], [clients[p[8]]["Id"]])
        link_records("Projects", "Department", projects[i]["Id"], [depts[p[9]]["Id"]])
        link_records("Projects", "Project_Lead", projects[i]["Id"], [emps[p[10]]["Id"]])

    # Project_Assignments (30)
    assign_roles = ["Tech_Lead", "Backend_Eng", "Frontend_Eng", "Infra_SRE", "PM", "QA_Lead", "Architect"]
    assignment_rows = []
    assignment_links = []
    for p_idx, p in enumerate(project_specs):
        team_indices = random.sample(range(6, len(emps)), k=3)
        for idx_in_team, emp_idx in enumerate(team_indices):
            role = assign_roles[(p_idx + idx_in_team) % len(assign_roles)]
            alloc = random.choice([25, 50, 75, 100])
            rate = random.choice([165, 185, 210, 235, 260])
            assignment_rows.append({
                "Assignment_Key": f"{p[1]}-{emp_specs[emp_idx][0].split()[0].upper()}",
                "Role_On_Project": role,
                "Allocation_Pct": alloc,
                "Hourly_Rate": rate,
                "Billable": p[2] != "Completed",
            })
            assignment_links.append((p_idx, emp_idx))
    assignments = insert_records("Project_Assignments", assignment_rows)
    for i, (p_idx, emp_idx) in enumerate(assignment_links):
        link_records("Project_Assignments", "Project", assignments[i]["Id"], [projects[p_idx]["Id"]])
        link_records("Project_Assignments", "Employee", assignments[i]["Id"], [emps[emp_idx]["Id"]])

    # Tasks (48) with Blocked_By dependency graph
    task_templates = [
        ("Design idempotent event schema", "Done", "High", 5, 16.0, 14.5, ["Backend", "TechDebt"]),
        ("Provision multi-AZ Postgres cluster", "Done", "Urgent", 8, 24.0, 26.0, ["Infra", "Security"]),
        ("Implement OAuth2 PKCE token exchange", "In_Review", "High", 5, 18.0, 17.0, ["Security", "Backend"]),
        ("Build real-time streaming dashboard", "In_Progress", "Medium", 8, 30.0, 19.5, ["Frontend", "Feature"]),
        ("Load test 50k RPS edge gateway", "Blocked", "Urgent", 13, 40.0, 12.0, ["Performance", "Infra"]),
        ("Fix race condition in webhook retry", "In_Progress", "Urgent", 3, 10.0, 8.5, ["Bug", "Backend"]),
        ("Automate Terraform drift detection", "Todo", "Medium", 5, 14.0, 0.0, ["Infra", "TechDebt"]),
        ("Add SOC2 audit trail export", "Backlog", "Low", 3, 12.0, 0.0, ["Security", "Feature"]),
    ]
    task_rows = []
    task_meta = []
    base_date = date(2026, 11, 1)
    for p_idx, p in enumerate(project_specs):
        for t_idx in range(4):
            tpl = task_templates[(p_idx * 3 + t_idx) % len(task_templates)]
            due = (base_date + timedelta(days=p_idx * 5 + t_idx * 7)).isoformat()
            task_rows.append({
                "Title": f"[{p[1]}] {tpl[0]}",
                "Status": tpl[1],
                "Priority": tpl[2],
                "Story_Points": tpl[3],
                "Estimated_Hours": tpl[4],
                "Actual_Hours": tpl[5],
                "Due_Date": due,
                "Tags": tpl[6],
            })
            emp_idx = random.randint(6, len(emps) - 1)
            task_meta.append((p_idx, emp_idx))
    tasks = insert_records("Tasks", task_rows)
    for i, (p_idx, emp_idx) in enumerate(task_meta):
        link_records("Tasks", "Project", tasks[i]["Id"], [projects[p_idx]["Id"]])
        link_records("Tasks", "Assignee", tasks[i]["Id"], [emps[emp_idx]["Id"]])
        # Within each project (groups of 4), make task 2 & 3 depend on earlier tasks
        if i % 4 in (2, 3):
            link_records("Tasks", "Blocked_By", tasks[i]["Id"], [tasks[i - 1]["Id"]])

    # Invoices (14) + Invoice_Line_Items (32)
    invoice_specs = [
        ("INV-2026-1001", "2026-10-01", "2026-10-31", "Paid", 8.5, "Q4 Enterprise Platform & SRE retainer", 0, 0),
        ("INV-2026-1002", "2026-11-01", "2026-11-30", "Paid", 8.5, "November recurring subscription", 0, 0),
        ("INV-2026-1003", "2026-12-01", "2026-12-31", "Sent", 8.5, "December recurring + AI Copilot seats", 0, 0),
        ("INV-2026-1004", "2026-10-15", "2026-11-14", "Paid", 0.0, "Genomic pipeline data connector", 1, 1),
        ("INV-2026-1005", "2026-11-15", "2026-12-15", "Overdue", 0.0, "Follow-up sent to AP department", 1, 1),
        ("INV-2026-1006", "2026-11-01", "2026-11-30", "Paid", 20.0, "EMEA VAT included", 2, 2),
        ("INV-2026-1007", "2026-12-01", "2026-12-31", "Sent", 20.0, "Monthly platform + edge gateway", 2, 2),
        ("INV-2026-1008", "2026-10-01", "2026-10-31", "Paid", 10.0, "Design System annual + Core Platform", 3, 3),
        ("INV-2026-1009", "2026-11-01", "2026-11-30", "Paid", 10.0, "APAC edge scaling add-on", 3, 11),
        ("INV-2026-1010", "2026-11-10", "2026-12-10", "Overdue", 8.5, "Zero-Trust Security Suite Q4", 4, 4),
        ("INV-2026-1011", "2026-12-05", "2027-01-04", "Draft", 0.0, "Pending PO number from customer", 5, 5),
        ("INV-2026-1012", "2026-11-20", "2026-12-20", "Sent", 23.0, "SEPA Instant Rail consulting", 6, 6),
    ]
    invoices = insert_records(
        "Invoices",
        [
            {
                "Invoice_Number": inv[0], "Issue_Date": inv[1], "Due_Date": inv[2],
                "Status": inv[3], "Tax_Rate_Pct": inv[4], "Notes": inv[5],
            }
            for inv in invoice_specs
        ],
    )
    for i, inv in enumerate(invoice_specs):
        link_records("Invoices", "Client", invoices[i]["Id"], [clients[inv[6]]["Id"]])
        link_records("Invoices", "Contract", invoices[i]["Id"], [contracts[inv[7]]["Id"]])

    line_rows = []
    line_links = []
    for inv_idx in range(len(invoices)):
        chosen_products = random.sample(range(len(products)), k=random.choice([2, 3]))
        for p_idx in chosen_products:
            prod = product_specs[p_idx]
            qty = random.choice([1, 2, 3, 5])
            disc = random.choice([0, 0, 5, 10])
            total = round(qty * prod[3] * (1 - disc / 100.0), 2)
            line_rows.append({
                "Line_Description": f"{prod[1]} ({qty}x)",
                "Quantity": qty,
                "Unit_Price": prod[3],
                "Discount_Pct": disc,
                "Line_Total": total,
            })
            line_links.append((inv_idx, p_idx))
    line_items = insert_records("Invoice_Line_Items", line_rows)
    for i, (inv_idx, p_idx) in enumerate(line_links):
        link_records("Invoice_Line_Items", "Invoice", line_items[i]["Id"], [invoices[inv_idx]["Id"]])
        link_records("Invoice_Line_Items", "Product", line_items[i]["Id"], [products[p_idx]["Id"]])

    # Support_Tickets (16)
    ticket_specs = [
        ("TKT-401", "Latency spike on EU-West webhook consumer", "Sev2_Degraded", "Investigating", "2026-12-08T10:15:00Z", 4, 0, 0, 20),
        ("TKT-402", "SSO SAML metadata rotation failing", "Sev1_Outage", "Resolved", "2026-12-01T08:40:00Z", 5, 4, 6, 13),
        ("TKT-403", "Postgres read replica lag > 30s", "Sev2_Degraded", "Open", "2026-12-10T14:22:00Z", 3, 0, 1, 20),
        ("TKT-404", "Export CSV timeout on 500k rows", "Sev3_Normal", "Waiting_Customer", "2026-12-05T16:05:00Z", 4, 1, 2, 21),
        ("TKT-405", "API rate limit headers missing on v2", "Sev4_Question", "Closed", "2026-11-28T11:30:00Z", 5, 3, 4, 21),
        ("TKT-406", "GPU node autoscaler stuck in pending", "Sev1_Outage", "Investigating", "2026-12-10T19:10:00Z", 2, 5, 7, 14),
        ("TKT-407", "SEPA XML encoding mismatch on umlauts", "Sev3_Normal", "Open", "2026-12-09T09:00:00Z", 4, 6, 8, 8),
        ("TKT-408", "Multi-region DNS failover drill verification", "Sev4_Question", "Resolved", "2026-12-03T13:45:00Z", 5, 8, 10, 13),
        ("TKT-409", "TLS 1.3 cipher suite compliance check", "Sev3_Normal", "Closed", "2026-11-25T15:20:00Z", 5, 4, 6, 14),
        ("TKT-410", "CDC connector offset reset after schema alter", "Sev2_Degraded", "Investigating", "2026-12-10T21:05:00Z", 3, 1, 2, 11),
    ]
    tickets = insert_records(
        "Support_Tickets",
        [
            {
                "Ticket_Key": t[0], "Subject": t[1], "Severity": t[2],
                "Status": t[3], "Created_At": t[4], "CSAT_Rating": t[5],
            }
            for t in ticket_specs
        ],
    )
    for i, t in enumerate(ticket_specs):
        link_records("Support_Tickets", "Client", tickets[i]["Id"], [clients[t[6]]["Id"]])
        link_records("Support_Tickets", "Related_Project", tickets[i]["Id"], [projects[t[7]]["Id"]])
        link_records("Support_Tickets", "Assigned_Engineer", tickets[i]["Id"], [emps[t[8]]["Id"]])

    print("\nSeed completed successfully!")


if __name__ == "__main__":
    main()
