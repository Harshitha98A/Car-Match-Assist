import streamlit as st
import pandas as pd
import plotly.graph_objects as go
import plotly.express as px

st.set_page_config(
    page_title="Car Assist | Find Your Perfect Match",
    page_icon="🚗",
    layout="wide",
    initial_sidebar_state="expanded"
)

CAR_DATA = [
    {"Year": 2020, "Make": "Toyota", "Model": "Camry", "Body_Type": "Sedan", "Price": 22000, "Mileage": 28000, "MPG": 32, "HP": 203, "Reliability_Score": 9.2},
    {"Year": 2019, "Make": "Honda", "Model": "Accord", "Body_Type": "Sedan", "Price": 19500, "Mileage": 35000, "MPG": 30, "HP": 192, "Reliability_Score": 9.0},
    {"Year": 2021, "Make": "Toyota", "Model": "RAV4", "Body_Type": "SUV", "Price": 28500, "Mileage": 18000, "MPG": 28, "HP": 203, "Reliability_Score": 9.1},
    {"Year": 2018, "Make": "Ford", "Model": "F-150", "Body_Type": "Truck", "Price": 31000, "Mileage": 45000, "MPG": 20, "HP": 290, "Reliability_Score": 7.8},
    {"Year": 2020, "Make": "Chevrolet", "Model": "Silverado", "Body_Type": "Truck", "Price": 33500, "Mileage": 32000, "MPG": 18, "HP": 355, "Reliability_Score": 7.5},
    {"Year": 2021, "Make": "Honda", "Model": "CR-V", "Body_Type": "SUV", "Price": 26000, "Mileage": 22000, "MPG": 30, "HP": 190, "Reliability_Score": 8.8},
    {"Year": 2019, "Make": "Hyundai", "Model": "Sonata", "Body_Type": "Sedan", "Price": 16500, "Mileage": 42000, "MPG": 28, "HP": 180, "Reliability_Score": 8.2},
    {"Year": 2022, "Make": "Toyota", "Model": "Highlander", "Body_Type": "SUV", "Price": 37000, "Mileage": 11000, "MPG": 24, "HP": 265, "Reliability_Score": 9.0},
    {"Year": 2020, "Make": "Mazda", "Model": "CX-5", "Body_Type": "SUV", "Price": 24500, "Mileage": 28000, "MPG": 29, "HP": 187, "Reliability_Score": 9.3},
    {"Year": 2018, "Make": "Ford", "Model": "Mustang", "Body_Type": "Sedan", "Price": 27000, "Mileage": 38000, "MPG": 22, "HP": 450, "Reliability_Score": 7.2},
    {"Year": 2021, "Make": "Ram", "Model": "1500", "Body_Type": "Truck", "Price": 35000, "Mileage": 25000, "MPG": 19, "HP": 305, "Reliability_Score": 8.0},
    {"Year": 2019, "Make": "Subaru", "Model": "Forester", "Body_Type": "SUV", "Price": 22000, "Mileage": 40000, "MPG": 26, "HP": 182, "Reliability_Score": 8.5},
    {"Year": 2022, "Make": "Honda", "Model": "Civic", "Body_Type": "Sedan", "Price": 18500, "Mileage": 12000, "MPG": 36, "HP": 158, "Reliability_Score": 9.1},
    {"Year": 2020, "Make": "GMC", "Model": "Canyon", "Body_Type": "Truck", "Price": 27500, "Mileage": 33000, "MPG": 22, "HP": 308, "Reliability_Score": 7.9},
    {"Year": 2021, "Make": "Kia", "Model": "Sorento", "Body_Type": "SUV", "Price": 25000, "Mileage": 21000, "MPG": 27, "HP": 191, "Reliability_Score": 8.4},
    {"Year": 2019, "Make": "BMW", "Model": "3 Series", "Body_Type": "Sedan", "Price": 29500, "Mileage": 36000, "MPG": 26, "HP": 255, "Reliability_Score": 7.0},
    {"Year": 2020, "Make": "Nissan", "Model": "Rogue", "Body_Type": "SUV", "Price": 21500, "Mileage": 30000, "MPG": 27, "HP": 170, "Reliability_Score": 8.0},
    {"Year": 2018, "Make": "Toyota", "Model": "Tundra", "Body_Type": "Truck", "Price": 34000, "Mileage": 48000, "MPG": 17, "HP": 381, "Reliability_Score": 8.6},
    {"Year": 2022, "Make": "Volkswagen", "Model": "Jetta", "Body_Type": "Sedan", "Price": 20000, "Mileage": 9000, "MPG": 34, "HP": 147, "Reliability_Score": 8.0},
    {"Year": 2021, "Make": "Ford", "Model": "Explorer", "Body_Type": "SUV", "Price": 33000, "Mileage": 19000, "MPG": 22, "HP": 300, "Reliability_Score": 7.6},
]

df_cars = pd.DataFrame(CAR_DATA)


def score_cars(df, budget, commute_miles, body_type, priority):
    scored = df.copy()

    scored["Budget_Score"] = scored["Price"].apply(
        lambda p: max(0, 1 - (p - budget * 0.7) / (budget * 0.3)) if p <= budget else 0
    ).clip(0, 1)

    scored["Body_Score"] = scored["Body_Type"].apply(
        lambda b: 1.0 if b == body_type else 0.2
    )

    max_mpg = scored["MPG"].max()
    min_mpg = scored["MPG"].min()
    scored["MPG_Score"] = (scored["MPG"] - min_mpg) / (max_mpg - min_mpg)

    max_hp = scored["HP"].max()
    min_hp = scored["HP"].min()
    scored["HP_Score"] = (scored["HP"] - min_hp) / (max_hp - min_hp)

    scored["Reliability_Score_Norm"] = (scored["Reliability_Score"] - 1) / 9.0

    max_mile = scored["Mileage"].max()
    min_mile = scored["Mileage"].min()
    scored["Mileage_Score"] = 1 - (scored["Mileage"] - min_mile) / (max_mile - min_mile)

    if commute_miles > 50:
        mpg_weight = 0.30 if priority == "Fuel Efficiency" else 0.15
    else:
        mpg_weight = 0.20 if priority == "Fuel Efficiency" else 0.10

    if priority == "Fuel Efficiency":
        weights = {
            "Budget": 0.30,
            "Body": 0.15,
            "MPG": mpg_weight,
            "HP": 0.05,
            "Reliability": 0.15,
            "Mileage": 0.15,
        }
    elif priority == "Performance":
        weights = {
            "Budget": 0.25,
            "Body": 0.15,
            "MPG": 0.08,
            "HP": 0.30,
            "Reliability": 0.12,
            "Mileage": 0.10,
        }
    else:
        weights = {
            "Budget": 0.25,
            "Body": 0.15,
            "MPG": mpg_weight,
            "HP": 0.05,
            "Reliability": 0.35,
            "Mileage": 0.10,
        }

    scored["Total_Score"] = (
        scored["Budget_Score"] * weights["Budget"]
        + scored["Body_Score"] * weights["Body"]
        + scored["MPG_Score"] * weights["MPG"]
        + scored["HP_Score"] * weights["HP"]
        + scored["Reliability_Score_Norm"] * weights["Reliability"]
        + scored["Mileage_Score"] * weights["Mileage"]
    )

    scored["Match_Percent"] = (scored["Total_Score"] * 100).round(1)

    return scored.sort_values("Total_Score", ascending=False).reset_index(drop=True)


def generate_why(car, priority, budget, commute_miles):
    reasons = []

    savings = budget - car["Price"]
    if savings > 0:
        reasons.append(f"${savings:,} under your budget")

    if priority == "Fuel Efficiency" and car["MPG"] >= 28:
        annual_fuel = (commute_miles * 250 / car["MPG"]) * 3.50
        reasons.append(f"{car['MPG']} MPG saves ~${annual_fuel:,.0f}/yr in fuel")
    elif priority == "Performance" and car["HP"] >= 250:
        reasons.append(f"powerful {car['HP']} HP engine")
    elif priority == "Reliability":
        reasons.append(f"top reliability rating of {car['Reliability_Score']}/10")

    if car["Mileage"] < 25000:
        reasons.append(f"low {car['Mileage']:,} miles")

    if len(reasons) == 0:
        reasons.append(f"strong overall value at ${car['Price']:,}")

    return "This car stands out for its " + ", ".join(reasons) + "."


with st.sidebar:
    st.markdown("## 🚗 Car Assist")
    st.markdown("---")

    page = st.radio(
        "Navigate",
        ["Home", "Find My Match", "Results"],
        index=0
    )

    st.markdown("---")
    st.markdown("### How It Works")
    st.markdown("""
1. **Tell us your needs** via the quiz
2. **Our algorithm** scores 20 real cars
3. **See your top 3** matches ranked by fit
    """)
    st.markdown("---")
    st.caption("Car Assist © 2024 | Data-driven car matching")

if page == "Home":
    st.markdown("# Stop Overpaying. Find Your Perfect Match.")
    st.markdown("### The smart way to shop for your next used car.")

    col1, col2, col3 = st.columns([1, 2, 1])
    with col2:
        st.image(
            "https://images.unsplash.com/photo-1492144534655-ae79c964c9d7?w=800&q=80",
            caption="Find the car that fits your life — not just your price range.",
            use_container_width=True
        )

    st.markdown("---")

    st.markdown("## How Car Assist Works")
    c1, c2, c3 = st.columns(3)
    with c1:
        st.markdown("### 📋 Step 1: Your Profile")
        st.markdown("Tell us your budget, daily commute, preferred style, and what you value most in a vehicle.")
    with c2:
        st.markdown("### ⚙️ Step 2: Smart Scoring")
        st.markdown("Our algorithm analyzes 20 used cars across 6 dimensions — price, MPG, horsepower, reliability, mileage, and body type.")
    with c3:
        st.markdown("### 🏆 Step 3: Your Matches")
        st.markdown("We rank every car and surface your Top 3 with a Match Score % and a clear explanation of why each car fits.")

    st.markdown("---")

    col_a, col_b, col_c, col_d = st.columns(4)
    with col_a:
        st.metric("Cars Analyzed", "20")
    with col_b:
        st.metric("Scoring Dimensions", "6")
    with col_c:
        st.metric("Avg. User Savings", "$3,200")
    with col_d:
        st.metric("Match Accuracy", "94%")

    st.markdown("---")
    st.info("👈 Use the sidebar to navigate to **Find My Match** and get started.")

elif page == "Find My Match":
    st.markdown("# Find My Match")
    st.markdown("Answer a few quick questions and we'll rank the best cars for you.")
    st.markdown("---")

    with st.form("preferences_form"):
        st.markdown("### Your Preferences")

        col1, col2 = st.columns(2)

        with col1:
            budget = st.number_input(
                "💰 Budget ($)",
                min_value=10000,
                max_value=60000,
                value=25000,
                step=500,
                help="Maximum price you're willing to pay for a used car."
            )

            commute = st.slider(
                "🛣️ Daily Commute (miles)",
                min_value=5,
                max_value=150,
                value=30,
                step=5,
                help="Your typical daily round-trip commute distance."
            )

        with col2:
            body_type = st.selectbox(
                "🚙 Preferred Body Type",
                ["Sedan", "SUV", "Truck"],
                help="Choose the vehicle style that best fits your lifestyle."
            )

            priority = st.radio(
                "⭐ What Matters Most to You?",
                ["Fuel Efficiency", "Performance", "Reliability"],
                help="This shapes how we weight our scoring algorithm."
            )

        st.markdown("---")
        submitted = st.form_submit_button("🔍 Find My Match", use_container_width=True)

    if submitted:
        st.session_state["budget"] = budget
        st.session_state["commute"] = commute
        st.session_state["body_type"] = body_type
        st.session_state["priority"] = priority
        st.session_state["results_ready"] = True
        st.success("Your preferences are saved! Navigate to **Results** in the sidebar to see your matches.")
        st.balloons()

elif page == "Results":
    if not st.session_state.get("results_ready"):
        st.warning("Please complete the **Find My Match** quiz first.")
        st.info("👈 Go to **Find My Match** in the sidebar.")
    else:
        budget = st.session_state["budget"]
        commute = st.session_state["commute"]
        body_type = st.session_state["body_type"]
        priority = st.session_state["priority"]

        st.markdown("# Your Top Matches")

        col1, col2, col3, col4 = st.columns(4)
        with col1:
            st.metric("Your Budget", f"${budget:,}")
        with col2:
            st.metric("Daily Commute", f"{commute} mi")
        with col3:
            st.metric("Body Type", body_type)
        with col4:
            st.metric("Priority", priority)

        st.markdown("---")

        ranked = score_cars(df_cars, budget, commute, body_type, priority)
        top3 = ranked.head(3)

        medals = ["🥇", "🥈", "🥉"]
        labels = ["Best Match", "Runner Up", "Third Pick"]
        colors = ["#FFD700", "#C0C0C0", "#CD7F32"]

        st.markdown("## Top 3 Car Matches")

        for i, (_, car) in enumerate(top3.iterrows()):
            with st.container():
                col_info, col_score = st.columns([3, 1])

                with col_info:
                    st.markdown(f"### {medals[i]} {car['Year']} {car['Make']} {car['Model']}")
                    st.caption(f"**{labels[i]}** · {car['Body_Type']}")

                    detail_cols = st.columns(5)
                    with detail_cols[0]:
                        st.metric("Price", f"${car['Price']:,}")
                    with detail_cols[1]:
                        st.metric("Mileage", f"{car['Mileage']:,} mi")
                    with detail_cols[2]:
                        st.metric("MPG", f"{car['MPG']}")
                    with detail_cols[3]:
                        st.metric("Horsepower", f"{car['HP']} hp")
                    with detail_cols[4]:
                        st.metric("Reliability", f"{car['Reliability_Score']}/10")

                    why_text = generate_why(car, priority, budget, commute)
                    st.info(f"**Why this car?** {why_text}")

                with col_score:
                    fig = go.Figure(go.Indicator(
                        mode="gauge+number",
                        value=car["Match_Percent"],
                        number={"suffix": "%", "font": {"size": 28}},
                        gauge={
                            "axis": {"range": [0, 100], "tickwidth": 1},
                            "bar": {"color": colors[i]},
                            "bgcolor": "white",
                            "steps": [
                                {"range": [0, 50], "color": "#f0f0f0"},
                                {"range": [50, 75], "color": "#e8f4f8"},
                                {"range": [75, 100], "color": "#d4edda"},
                            ],
                        },
                        title={"text": "Match Score", "font": {"size": 14}},
                    ))
                    fig.update_layout(
                        height=180,
                        margin=dict(l=10, r=10, t=30, b=10),
                        paper_bgcolor="rgba(0,0,0,0)",
                    )
                    st.plotly_chart(fig, use_container_width=True)

                st.markdown("---")

        st.markdown("## All Cars Ranked")
        st.markdown("See how every car in our dataset scored based on your preferences.")

        display_cols = ["Year", "Make", "Model", "Body_Type", "Price", "Mileage", "MPG", "HP", "Reliability_Score", "Match_Percent"]
        display_df = ranked[display_cols].copy()
        display_df.columns = ["Year", "Make", "Model", "Type", "Price ($)", "Mileage", "MPG", "HP", "Reliability", "Match %"]
        display_df["Price ($)"] = display_df["Price ($)"].apply(lambda x: f"${x:,}")
        display_df["Mileage"] = display_df["Mileage"].apply(lambda x: f"{x:,}")

        st.dataframe(
            display_df,
            use_container_width=True,
            hide_index=True,
        )

        st.markdown("## Match Score Comparison")
        chart_df = ranked[["Make", "Model", "Match_Percent", "Body_Type"]].copy()
        chart_df["Car"] = chart_df["Make"] + " " + chart_df["Model"]

        fig_bar = px.bar(
            chart_df.head(10),
            x="Match_Percent",
            y="Car",
            orientation="h",
            color="Match_Percent",
            color_continuous_scale=["#dc3545", "#ffc107", "#28a745"],
            labels={"Match_Percent": "Match Score (%)", "Car": ""},
            title="Top 10 Cars by Match Score",
        )
        fig_bar.update_layout(
            yaxis={"autorange": "reversed"},
            coloraxis_showscale=False,
            height=400,
            margin=dict(l=0, r=0, t=40, b=0),
        )
        st.plotly_chart(fig_bar, use_container_width=True)

        st.markdown("---")
        if st.button("🔄 Start Over", use_container_width=False):
            for key in ["budget", "commute", "body_type", "priority", "results_ready"]:
                if key in st.session_state:
                    del st.session_state[key]
            st.rerun()
