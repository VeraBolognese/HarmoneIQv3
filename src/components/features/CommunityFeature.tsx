"use client";
import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Card, SectionHead, Pill, Toast } from "@/components/ui/primitives";
import { Heart, MessageCircle, ChevronRight, ShieldCheck } from "lucide-react";

const TOPICS = ["All", "HRT journey", "Sleep", "Work + career", "Brain fog", "Relationships", "Identity", "Body changes"];

const POSTS = [
  { id: 1, topic: "HRT journey", alias: "WillowMoon42", time: "2h ago", body: "Finally started HRT after 18 months of being dismissed. Oestrogen gel, day 3. Already sleeping better. Wish I'd pushed harder sooner.", likes: 34, replies: 12 },
  { id: 2, topic: "Work + career", alias: "Anonymous", time: "4h ago", body: "Had to excuse myself from a board presentation due to a hot flash. My face went completely red. I'm a VP. This is humiliating and nobody talks about it.", likes: 67, replies: 28 },
  { id: 3, topic: "Brain fog", alias: "SilverOak", time: "6h ago", body: "Forgot three words in a sentence mid-meeting today. I'm a lawyer. This is terrifying. Anyone found anything that actually helps cognition?", likes: 41, replies: 19 },
  { id: 4, topic: "Sleep", alias: "NightBirch", time: "8h ago", body: "Magnesium glycinate genuinely changed my life. 6 weeks in. Going from waking at 2am drenched to sleeping through. Try it if you haven't.", likes: 89, replies: 31 },
  { id: 5, topic: "Identity", alias: "Anonymous", time: "1d ago", body: "Does anyone else feel like they're grieving the person they used to be while also slowly becoming someone they actually like more? It's confusing and beautiful.", likes: 112, replies: 44 },
];

export default function CommunityFeature() {
  const [filter, setFilter] = useState("All");
  const [liked, setLiked] = useState<number[]>([]);
  const [toast, setToast] = useState("");
  const [showToast, setShowToast] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [anon, setAnon] = useState(true);

  const visible = filter === "All" ? POSTS : POSTS.filter(p => p.topic === filter);

  const like = (id: number) => {
    setLiked(prev => prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]);
  };

  const post = () => {
    setShowNew(false);
    setToast("Your post has been shared with the community");
    setShowToast(true);
    setTimeout(() => setShowToast(false), 3000);
  };

  return (
    <div className="space-y-5 stagger-children">
      <SectionHead title="Community" subtitle="You are not alone in this" />

      {/* Privacy badge */}
      <div className="flex items-center gap-2 px-4 py-3 rounded-2xl bg-[#f7e9e6] border border-[#ddbcc3]">
        <ShieldCheck size={15} style={{ color: "#ddbcc3" }} />
        <p className="text-xs text-[#593254] font-body">All posts can be made anonymously. Your identity is never required.</p>
      </div>

      {/* Topic filter */}
      <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-none" style={{ scrollbarWidth: "none" }}>
        {TOPICS.map(t => (
          <div key={t} className="flex-shrink-0">
            <Pill label={t} selected={filter === t} onClick={() => setFilter(t)} colour="sage" />
          </div>
        ))}
      </div>

      {/* New post CTA */}
      <motion.button
        onClick={() => setShowNew(true)}
        whileTap={{ scale: 0.97 }}
        className="w-full text-left px-4 py-3 rounded-2xl border-2 border-dashed border-[#e4c4bb] text-[#e4a695] text-sm font-body press-scale"
      >
        Share how you&apos;re feeling today...
      </motion.button>

      {/* Posts */}
      <div className="space-y-3">
        <AnimatePresence>
          {visible.map((p, i) => (
            <motion.div
              key={p.id}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ delay: i * 0.05 }}
            >
              <Card className="p-4">
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <div className="w-7 h-7 rounded-full flex items-center justify-center text-xs font-medium" style={{ background: "#f7e9e6", color: "#593254" }}>
                      {p.alias === "Anonymous" ? "A" : p.alias[0]}
                    </div>
                    <div>
                      <span className="text-xs font-medium text-[#593254] font-body">{p.alias}</span>
                      <span className="text-xs text-[#e4a695] font-body ml-2">{p.time}</span>
                    </div>
                  </div>
                  <span className="text-[10px] px-2 py-0.5 rounded-full font-body font-medium" style={{ background: "#f5e6ea", color: "#593254" }}>{p.topic}</span>
                </div>
                <p className="text-sm text-[#593254] font-body leading-relaxed mb-3">{p.body}</p>
                <div className="flex items-center gap-4">
                  <motion.button
                    whileTap={{ scale: 0.85 }}
                    onClick={() => like(p.id)}
                    className="flex items-center gap-1.5 text-xs font-body transition-colors"
                    style={{ color: liked.includes(p.id) ? "#f27373" : "#9a7090" }}
                  >
                    <Heart size={13} fill={liked.includes(p.id) ? "#f27373" : "none"} />
                    {p.likes + (liked.includes(p.id) ? 1 : 0)}
                  </motion.button>
                  <button className="flex items-center gap-1.5 text-xs text-[#e4a695] font-body">
                    <MessageCircle size={13} /> {p.replies}
                  </button>
                  <button className="ml-auto text-xs text-[#e4a695] font-body press-scale">Reply</button>
                </div>
              </Card>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      {/* New post modal */}
      <AnimatePresence>
        {showNew && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-50 flex items-end" style={{ background: "rgba(42,35,32,0.6)", backdropFilter: "blur(4px)" }}>
            <motion.div initial={{ y: "100%" }} animate={{ y: 0 }} exit={{ y: "100%" }} transition={{ type: "spring", stiffness: 340, damping: 32 }} className="w-full bg-white rounded-t-3xl p-6 space-y-4">
              <div className="w-10 h-1 bg-[#ddbcc3] rounded-full mx-auto" />
              <h3 className="font-display text-xl font-semibold text-[#593254]">Share with the community</h3>
              <textarea
                className="w-full h-32 p-3 rounded-xl border border-[#e4c4bb] text-sm font-body text-[#593254] resize-none focus:outline-none focus:border-[#f27373] bg-[#f7e9e6]"
                placeholder="What's on your mind? No wrong answers here."
              />
              <div className="flex items-center justify-between">
                <label className="flex items-center gap-2 cursor-pointer">
                  <div onClick={() => setAnon(a => !a)} className="w-9 h-5 rounded-full relative transition-colors" style={{ background: anon ? "#f27373" : "#ddbcc3" }}>
                    <motion.div animate={{ x: anon ? 16 : 2 }} transition={{ type: "spring", stiffness: 380, damping: 22 }} className="absolute top-0.5 w-4 h-4 bg-white rounded-full shadow" />
                  </div>
                  <span className="text-xs font-body text-[#593254]">Post anonymously</span>
                </label>
                <div className="flex gap-2">
                  <button onClick={() => setShowNew(false)} className="px-4 py-2 rounded-xl text-sm font-body text-[#9a7090] press-scale">Cancel</button>
                  <motion.button onClick={post} whileTap={{ scale: 0.96 }} className="px-5 py-2 rounded-xl text-sm font-semibold text-white btn-haptic" style={{ background: "#ddbcc3" }}>Post</motion.button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <Toast message={toast} visible={showToast} />
    </div>
  );
}
