import streamlit as st
import pandas as pd
import os
from dotenv import load_dotenv
from exa_py import Exa
import google.generativeai as genai
from typing import TypedDict, List
from langgraph.graph import StateGraph, END

# --- 1. LOAD SECRETS ---
load_dotenv()
EXA_KEY = os.getenv("EXA_API_KEY")
GEMINI_KEY = os.getenv("GOOGLE_API_KEY")

if GEMINI_KEY:
    genai.configure(api_key=GEMINI_KEY)

# --- 2. CONFIG & STYLES ---
st.set_page_config(page_title="Car Assist — Dallas AI Concierge", layout="wide")

st.markdown("""
    <style>
    .stApp { background-color: #020617; color: #e2e8f0; }
    [data-testid="stHeader"] { background-color: #020617; }
    .stButton>button { background-color: #3b82f6 !important; color: white !important; width: 100%; border-radius: 10px; font-weight: bold; height: 3em; }
    .coming-soon { background: #1e293b; padding: 25px; border-radius: 15px; border: 1px dashed #3b82f6; text-align: center; margin-top: 20px; }
    .ca-card { background: rgba(255,255,255,0.05); padding: 22px; border-radius: 15px; border: 1px solid #1e293b; margin-bottom: 15px; }
    .ca-card:hover { border-color: #3b82f6; background: rgba(59,130,246,0.07); }
    .verify-btn { display: inline-block; padding: 6px 14px; background: #1e293b; color: #60a5fa !important; border-radius: 8px; font-size: 0.8rem; text-decoration: none; font-weight: 600; border: 1px solid #3b82f6; }
    .premium-btn { display: inline-block; padding: 6px 14px; background: #4c1d95; color: #a78bfa !important; border-radius: 8px; font-size: 0.8rem; text-decoration: none; font-weight: 600; border: 1px solid #5b21b6; }
    </style>
    """, unsafe_allow_html=True)

# --- 3. LANGGRAPH STATE & NODES ---
class AgentState(TypedDict):
    city: str
    budget: int
    notes: str
    query: str
    results: List[dict]

def query_architect(state: AgentState):
    """NODE 1: Uses Gemini to enforce 'Clean Title' and Dallas constraints."""
    model = genai.GenerativeModel('gemini-2.0-flash')
    prompt = f"""
    Translate this car search into a professional neural search query for Exa.ai.
    Location: {state['city']} (Dallas Metroplex focus).
    Budget: ${state['budget']}.
    User Notes: {state['notes']}
    
    STRICT CONSTRAINT: You MUST prioritize "Clean Title" only. Avoid salvage or rebuilt cars.
    Return ONLY the optimized search string.
    """
    try:
        response = model.generate_content(prompt)
        return {"query": response.text.strip()}
    except:
        return {"query": f"Clean title {state['notes']} for sale in Dallas TX under ${state['budget']}"}

def exa_hunter(state: AgentState):
    """NODE 2: Deep Market Search using Exa Neural Engine."""
    if not EXA_KEY:
        return {"results": [{"title": "Demo Mode: Check API Keys", "url": "#"}]}
    try:
        exa = Exa(api_key=EXA_KEY)
        # Deep search finds actual listings across fragmented sites
        response = exa.search(state['query'], type="deep", num_results=5)
        return {"results": [{"title": r.title, "url": r.url} for r in response.results]}
    except Exception:
        return {"results": [{"title": "Search error - fallback active", "url": "#"}]}

# Build Graph
builder = StateGraph(AgentState)
builder.add_node("architect", query_architect)
builder.add_node("hunter", exa_hunter)
builder.set_entry_point("architect")
builder.add_edge("architect", "hunter")
builder.add_edge("hunter", END)
graph = builder.compile()

# --- 4. UI COMPONENTS ---
def render_playbook():
    st.markdown("---")
    st.markdown("### 🏁 Your Dallas Buying Playbook")
    st.info("Agentic matches found. Follow this verified path to avoid scams in the Metroplex.")
    
    c1, c2, c3, c4 = st.columns(4)
    with c1:
        st.markdown("#### 💬 1. VIN Request")
        st.caption("Message the seller: 'Can I have the VIN to verify the Clean Title status and run a history report?'")
    with c2:
        st.markdown("#### 📑 2. Gov Verify")
        st.caption("Use the **NHTSA vPIC** tool to ensure the VIN matches the car's factory specs (Year/Make/Model).")
    with c3:
        st.markdown("#### 🛠️ 3. PPI Audit")
        st.caption("Schedule a **Pre-Purchase Inspection (PPI)** at a Dallas Firestone to check for hidden leaks or frame damage.")
    with c4:
        st.markdown("#### 🤝 4. Secure Close")
        st.caption("Finalize at a bank. Verify the ID of the seller matches the name on the **Blue Texas Title**.")

    # --- NEW: DETAILED DOCUMENT CHECKLIST ---
    st.markdown("### 📋 Document & Service Audit")
    col_a, col_b = st.columns(2)
    
    with col_a:
        st.markdown("**📄 Essential Documents to Request:**")
        st.write("""
        * **Original Texas Title:** Ensure it is 'Blue' (Clean) and not 'Orange/Brown' (Salvage).
        * **Valid Photo ID:** Must match the name printed on the front of the Title.
        * **Recent Emissions/Inspection:** Texas requires a passing inspection for registration.
        * **Bill of Sale:** A signed record of the transaction amount and date.
        """)

    with col_b:
        st.markdown("**🔧 Service History Red Flags:**")
        st.write("""
        * **Maintenance Logs:** Ask for receipts of oil changes every 5k–10k miles.
        * **Major Intervals:** For a Prius/Toyota, ask if the **100k-mile service** (plugs/coolant) was done.
        * **Tire Age:** Check the DOT code; Dallas heat cracks tires older than 6 years.
        * **Open Recalls:** Verify via the NHTSA link that all safety recalls are 'Closed'.
        """)

    with st.expander("📝 Copy/Paste Message to Seller"):
        st.code(f"""
Hi, I'm interested in your listing. Before we meet, could you please provide:
1. The 17-digit VIN for a history check?
2. A photo of the service records/receipts for the last 2 years?
3. Confirmation that you have the physical Clean Title in your name?
Thanks!
        """)

# --- 5. MAIN FLOW ---
st.title("🚗 Car Assist")
st.markdown("*Stop Paying More for Your Next Car! Use our Agentic Market Intelligence & Multi-Source VIN Verification System*")

with st.sidebar:
    st.header("📖 Knowledge Base")
    with st.expander("🛡️ Clean Title"):
        st.write("A 'Clean Title' confirms the car hasn't been 'totaled' by insurance. Vital for Texas resale value.")
    with st.expander("🏛️ Why NHTSA?"):
        st.write("The NHTSA vPIC is a free federal database that verifies a car's factory specs against its VIN.")

city = st.selectbox("Market Selection", ["Dallas, TX", "Austin, TX", "Houston, TX"])

if city != "Dallas, TX":
    st.markdown(f'<div class="coming-soon">🚧 {city} Market Coming Soon. We are currently specialized in <b>Dallas</b>.</div>', unsafe_allow_html=True)
else:
    with st.form("blueprint_form"):
        st.markdown("### 📝 Build Your Buying Blueprint")
        budget = st.number_input("Max Budget ($)", 5000, 100000, 25000)
        notes = st.text_area("Requirements (e.g. '2020 Toyota Prius', 'AWD SUV', 'Low Mileage')")
        submitted = st.form_submit_button("Launch Agentic Hunt")

    if submitted:
        with st.spinner("🤖 Agentic Hunter scanning live Dallas listings..."):
            final_state = graph.invoke({"city": city, "budget": budget, "notes": notes})
        
        st.markdown("---")
        # Market Reality Disclaimer
        st.warning(f"**💡 Market Reality Check:** Finding a **{notes}** for **${budget:,}** is a high-difficulty search. Results prioritize the closest matches with a **Clean Title** focus.")
        
        st.markdown("### ✅ Top Market Hits")
        
        if final_state['results']:
            for res in final_state['results']:
                st.markdown(f"""
                    <div class="ca-card">
                        <div style="font-weight:bold; font-size:1.1rem; color:#60a5fa; margin-bottom:12px;">🔍 {res['title']}</div>
                        <div style="display:flex; gap:10px; flex-wrap:wrap;">
                            <a href="{res['url']}" target="_blank" class="verify-btn" style="background:#3b82f6; color:white !important;">View Listing ↗</a>
                            <a href="https://vpic.nhtsa.dot.gov/decoder/" target="_blank" class="verify-btn">🛡️ Gov VIN Verify</a>
                            <a href="https://www.beenverified.com/vehicle-history/" target="_blank" class="premium-btn">💎 Check History</a>
                        </div>
                        <div style="margin-top:12px; font-size:0.8rem; color:#94a3b8;">
                            💡 <b>Agent Tip:</b> Locate the 17-digit VIN in the listing, then use the <b>Gov VIN Verify</b> button to check factory specs for free.
                        </div>
                    </div>
                """, unsafe_allow_html=True)
            render_playbook()
        else:
            st.info("No live listings found matching your specific constraints. Try broadening your budget or requirements.")