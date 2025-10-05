import React ,{useContext, useRef, useState} from 'react'
import  { userDataContext } from '../context/userContext'
import { useNavigate } from 'react-router-dom'
import axios from 'axios'
import { useEffect } from 'react'

function Home() {
  const {userData,serverUrl,setUserData,getGeminiResponse}=useContext(userDataContext)
  const navigate=useNavigate()
  const [listening,setListening]=useState(false)
  const isSpeakingRef=useRef(false)
  const recognitionRef=useRef(null)
  const synth= window.speechSynthesis


  const handleLogOut=async()=>{
    try {
      const result=await axios.get(`${serverUrl}/api/auth/logout`,{withCredentials:true})
      setUserData(null)
      navigate("/signin")
    } catch (error) {
      setUserData(null)
      console.log(error)
    }
  }

  const speak=(text)=>{
    const utterence=new SpeechSynthesisUtterance(text)
    isSpeakingRef.current=true
    utterence.onend=()=>{
      isSpeakingRef.current=false
      recognitionRef.current?.start()
    }
    synth.speak(utterence)
   
  }
 const handleCommand=(data)=>{
  const {type,userInput,response}=data
  speak(response);

  if(type==="google_search"){
    const query=encodeURIComponent(userInput);
    window.open(`https://www.google.com/search?q=${query}`,'_blank');
  }
  if(type==="youtube_search" || type==="youtube_play"){
    const query=encodeURIComponent(userInput);
    window.open(`https://www.youtube.com/search?q=${query}`,'_blank')
  }
  if(type==="weather_show"){
    window.open(`https://www.google.com/search?q=weather`,"_blank")
  }
  if(type==='facebook_open'){
    window.open(`https://www.facebook.com/`,"_blank");
  }
  if(type==="instagram_open"){
    window.open("https://www.instagram.com/","_blank");
  }

 }

  useEffect(()=>{
      const SpeechRecognition=window.SpeechRecognition || window.webkitSpeechRecognition

      const recognition=new SpeechRecognition();
      recognition.continuous=true,
      //recognition.interimResults=true,
      recognition.lang='en-US'

      recognitionRef.current=recognition

      const isRecognizingRef={current:false}

      const safeRecognition=()=>{
        if(!isSpeakingRef.current && !isRecognizingRef.current){
          try {
            recognition.start()
            console.log("recoginiton requested to start")
          } catch (error) {
            if(error.name !=="InvalidStateError"){
              console.error("start error ",error)
            }
            
          }
           
        }
      }
      

      recognition.onstart=()=>{
        console.log("speak now...")
        isRecognizingRef.current=true;
        setListening(true)
      };

      recognition.onspeechstart=()=>{
        console.log("speech detected...")
        isRecognizingRef.current=true;
        setListening(true)
      }

      recognition.onspeechend=()=>{
        console.log("speech ended...")
        isRecognizingRef.current=false;
        setListening(false)

        if(!isRecognizingRef.current){
          setTimeout(()=>{
            safeRecognition()
          },1000);
        
        }
      }
       recognition.onerror=(e)=>{
        console.log("recognition error:", e.error);
        isRecognizingRef.current=false;
        setListening(false)
        if(e.error!=="aborted" && !isSpeakingRef.current){
          setTimeout(()=>{
            safeRecognition();
          },1000)
        }
       }
         

      recognition.onresult=async (e)=>{
        const transcript=e.results[e.results.length-1][0].transcript.trim();
        console.log("you said :"+ transcript);


      if(transcript.toLowerCase().includes(userData.assistantName.toLowerCase())){

        recognition.stop()
        isRecognizingRef.current=false
        setListening(false)
       const data=await getGeminiResponse(transcript)
       console.log(data)
       handleCommand(data)
      }
      }

    const fallback=setInterval(()=>{
       if(!isSpeakingRef.current && !isRecognizingRef.current){
        safeRecognition()
       }
      
    },10000)
    safeRecognition()
    return ()=>{
      recognition.stop()
      setListening(false)
      isRecognizingRef.current=false
      clearInterval(fallback)
    }
    

     
      
  },[])


  return (
    <div className="w-full h-[100vh] bg-gradient-to-t from-black to-[#02023d] flex justify-center items-center flex-col gap-[20px]">
        <button className='min-w-[150px] h-[50px] mt-[30px] text-black font-semibold bg-white absolute top-[20px] right-[20px] rounded-full text-[19px] cursor-pointer' onClick={handleLogOut}> Log Out</button>
          <button className='min-w-[150px] h-[50px] mt-[30px] text-black font-semibold bg-white absolute  top-[100px] right-[20px] rounded-full text-[19px] px-[20px] py-[10px] cursor-pointer'onClick={()=>navigate("/customize")}> Customize your Assistant </button>
       <div className='w-[300px] h-[400px] flex justify-center items-center overflow-hidden rounded-4xl shadow-lg'>
        <img src={userData?.assistantImage} alt='' className='h-full object-cover'/>
       
       </div>
        <h1 className='text-white text-[18px] font-semibold'>I'm {userData.assistantName}</h1>
    </div>
  )
}
export default Home
