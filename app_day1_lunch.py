import random

import streamlit as st

st.set_page_config(page_title="오늘의 점심 & 행운 룰렛", page_icon="🍱")
st.title("중앙고 오늘의 점심 & 행운 룰렛")
mood = st.radio("오늘 기분은 어떤가요?", ["피곤함", "보통", "최고"], horizontal=True)
menus = ["돈가스", "제육볶음", "마라탕", "김치볶음밥", "샌드위치"]
cheers = ["오늘도 충분히 잘하고 있어요!", "작은 한 걸음이 큰 변화를 만들어요!", "맛있는 점심 먹고 힘내요!"]
colors = ["빨강 ❤️", "파랑 💙", "노랑 💛", "초록 💚", "보라 💜"]

if st.button("오늘의 추천 뽑기!", type="primary"):
    menu, cheer, color = random.choice(menus), random.choice(cheers), random.choice(colors)
    st.subheader(f"{mood}인 오늘을 위한 추천")
    first, second, third = st.columns(3)
    first.metric("🍱 오늘의 메뉴", menu)
    second.metric("💬 응원 한마디", cheer)
    third.metric("🎨 행운의 색깔", color)
    st.balloons()
