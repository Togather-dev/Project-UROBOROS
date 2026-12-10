import { useState } from "react"
import { useNavigate } from "react-router-dom"
import { Button } from "@/components/ui/button"
import Jubilee from "@/assets/images/jubilee.png"
import { Icon } from "@iconify/react"
import LoginDialog from "@/features/auth/components/login-dialog"
import CreateProfile from "@/features/auth/components/create-profile"

export default function LandingPage() {
  const navigate = useNavigate()
  const currentYear = new Date().getFullYear()
  const [showVideo, setShowVideo] = useState(false)

  const toggleVideo = () => {
    if (showVideo) {
      setShowVideo(false)
    } else {
      setShowVideo(true)
    }
  }

  return (
    <>
      <div className="relative flex h-[calc(100dvh-1.77rem)] items-center justify-center overflow-hidden bg-[#FFDECE] bg-[url('@/assets/svg/backdrop_clean.svg')] bg-bottom-right bg-no-repeat sm:h-[calc(100dvh-1.8rem)] md:bg-bottom lg:bg-cover">
        <div className="absolute right-[8dvw] bottom-[5dvw] z-20 h-[30dvw] w-[12dvw] bg-[url('@/assets/svg/st_laurence.svg')] bg-contain bg-center bg-no-repeat transition-all duration-500 hover:scale-105">
          <a
            href="https://www.saintlaurence.org.uk/"
            className="absolute z-10 h-full w-full"
            target="_blank"
          ></a>
        </div>
        <div className="absolute right-[8.4dvw] bottom-[2.5dvw] z-30 h-[6dvw] w-[12dvw] bg-[url('@/assets/svg/mud.svg')] bg-contain bg-center bg-no-repeat"></div>
        <div className="absolute top-10 z-50 lg:right-20">
          <div className="grid grid-cols-2 gap-2 p-2">
            <CreateProfile />
            <LoginDialog />
          </div>
        </div>
        <div className="md:absolute md:top-1/2 md:left-1/2 md:-translate-x-1/2 md:-translate-y-1/2 lg:left-[27%]">
          <img src={Jubilee} alt="jubilee" className="w-[60dvw] lg:w-[35dvw]" />
        </div>
      </div>
      <div className="absolute bottom-6 left-0 z-50 w-full sm:bottom-10 sm:left-5 sm:w-auto">
        <div className="flex justify-center">
          <Button
            onClick={() => navigate("/feedback")}
            className="bg-[#FBCCC0] text-primary hover:bg-[#FBCCC0]/90"
          >
            <Icon icon="mingcute:edit-4-line" />
            Feedback
          </Button>
        </div>
      </div>

      <div className="relative z-10 flex w-full items-end border-t border-border bg-primary pb-2 pl-4 sm:h-[1.8rem]">
        <p className="font-regular text-[0.8rem] text-[#FBCCC0]/40">
          Developed by{" "}
          <a href="http://a2kgroup.org" target="_blank">
            A2K Group Corporation <span> © {currentYear}</span>
          </a>
        </p>
      </div>
      <div className="fixed bottom-12 left-[calc(50%-10.5rem)] z-40 flex h-44 w-84 origin-bottom scale-[85%] flex-col items-center gap-4 rounded-[1rem] bg-[#FBCCC0] px-8 py-[0.8rem] text-[1.05rem] font-medium text-accent shadow-xl shadow-black/20 transition-all duration-200 sm:-bottom-32 sm:z-0 sm:h-52 sm:scale-100 sm:shadow-2xl sm:shadow-black sm:hover:bottom-[-1.6rem] sm:hover:scale-[150%]">
        <p className="whitespace-nowrap text-primary">
          Need <span className="font-bold">help</span> creating an account?
        </p>
        <div
          className="flex h-24 w-full cursor-pointer rounded-md border border-accent/30 bg-accent/10 p-2 transition-all hover:bg-accent/20"
          onClick={toggleVideo}
        >
          <div className="flex h-full w-24 items-end justify-end rounded-md bg-white/80 bg-[url('@/assets/images/slide-thumbnail.png')] bg-contain bg-center p-2">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="24"
              height="24"
              viewBox="0 0 24 24"
            >
              <rect width="24" height="24" fill="none" />
              <g fill="none">
                <path d="m12.593 23.258l-.011.002l-.071.035l-.02.004l-.014-.004l-.071-.035q-.016-.005-.024.005l-.004.01l-.017.428l.005.02l.01.013l.104.074l.015.004l.012-.004l.104-.074l.012-.016l.004-.017l-.017-.427q-.004-.016-.017-.018m.265-.113l-.013.002l-.185.093l-.01.01l-.003.011l.018.43l.005.012l.008.007l.201.093q.019.005.029-.008l.004-.014l-.034-.614q-.005-.018-.02-.022m-.715.002a.02.02 0 0 0-.027.006l-.006.014l-.034.614q.001.018.017.024l.015-.002l.201-.093l.01-.008l.004-.011l.017-.43l-.003-.012l-.01-.01z" />
                <path
                  fill="currentColor"
                  d="M12 2c5.523 0 10 4.477 10 10s-4.477 10-10 10S2 17.523 2 12S6.477 2 12 2M8.964 8.65l-.053.5l-.03.333l-.042.6l-.024.46l-.018.505l-.01.549v.578l.01.549l.018.506l.024.46l.042.6l.071.73l.013.102a1.192 1.192 0 0 0 1.651.954l.456-.202l.651-.309l.39-.196l.43-.224l.466-.253l.498-.282l.493-.29l.231-.14l.43-.27l.388-.25l.342-.229l.653-.46l.177-.131a1.192 1.192 0 0 0-.001-1.908l-.406-.297l-.275-.193l-.32-.218l-.565-.368l-.428-.268l-.47-.282l-.499-.288l-.478-.265l-.447-.238l-.41-.21l-.54-.263l-.439-.202l-.23-.102l-.095-.04a1.192 1.192 0 0 0-1.654.952"
                />
              </g>
            </svg>
          </div>
          <div className="flex h-full w-full flex-1 flex-col gap-3 py-[0.4rem] pl-[0.8rem] text-primary">
            <p className="text-[0.8rem] leading-[0.9rem] font-bold">
              Creating a Parishioner Account
            </p>
            <div className="flex w-[3.6rem] justify-center rounded-full bg-primary px-2 py-1">
              <p className="text-[0.6rem] font-normal text-primary-foreground">
                Tutorial
              </p>
            </div>
          </div>
        </div>
      </div>
      <div
        className={`fixed right-0 left-0 z-99 flex flex-col items-center justify-center gap-4 bg-black/90 transition-none duration-300 sm:gap-8 ${
          showVideo
            ? "top-0 bottom-0 opacity-100"
            : "top-full -bottom-full opacity-0"
        }`}
      >
        <div className="h-[56dvw] w-[99dvw] sm:h-[80dvh] sm:w-[75dvw]">
          {showVideo && (
            <iframe
              className="rounded-2xl"
              src="https://www.youtube.com/embed/3pAuz0TTVn0?controls=1&mute=1&autoplay=1"
              title="Creating a Parishioner Account"
              style={{
                border: "1px solid",
                width: "100%",
                height: "100%",
              }}
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
              referrerPolicy="strict-origin-when-cross-origin"
              allowFullScreen
            ></iframe>
          )}
        </div>
        <p
          className="cursor-pointer rounded-full bg-primary px-12 py-3 text-[1rem] font-medium text-primary-foreground hover:underline sm:text-[1.2rem]"
          onClick={toggleVideo}
        >
          Close
        </p>
      </div>
    </>
  )
}
