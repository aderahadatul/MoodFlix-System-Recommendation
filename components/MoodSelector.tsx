"use client";

interface MoodSelectorProps {
  moods: any[];
  selectedMood: any;
  setSelectedMood: (mood: any) => void;
}

export default function MoodSelector({
  moods,
  selectedMood,
  setSelectedMood,
}: MoodSelectorProps) {

  const handleMoodClick = (mood: any) => {
    const stored = localStorage.getItem("moodStats");
    const parsed = stored ? JSON.parse(stored) : {};

    parsed[mood.nama] = (parsed[mood.nama] || 0) + 1;

    localStorage.setItem("moodStats", JSON.stringify(parsed));

    setSelectedMood(mood);
  };

  return (
    <section className="max-w-7xl mx-auto px-6 mt-10">
      <h3 className="text-3xl font-semibold mb-8 text-white">
        How's your mood today?
      </h3>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-6">
        {moods.map((mood, index) => (
          <div
            key={index}
            onClick={() => handleMoodClick(mood)}
            className={`
              cursor-pointer h-[180px] rounded-3xl border
              flex flex-col items-center justify-center text-center
              transition-all duration-300 hover:scale-105
              ${
                selectedMood?.nama === mood.nama
                  ? "border-pink-400 bg-white/10 shadow-2xl"
                  : "border-white/10 bg-white/5 hover:bg-white/10"
              }
            `}
          >
            {/* IMAGE */}
            <div className="w-16 h-16 rounded-full overflow-hidden mb-3">
              <img
                src={mood.image}
                alt={mood.nama}
                className="w-full h-full object-cover"
              />
            </div>

            <h4 className="text-xl font-bold text-white">
              {mood.nama}
            </h4>

            <p className="text-sm text-gray-300 mt-1 px-3">
              {mood.genres}
            </p>
          </div>
        ))}
      </div>
    </section>
  );
}