import logo from './logo.svg';
import './App.css';
/** @jsxImportSource @emotion/react  */
import React,{useEffect, useState, useRef} from 'react'
import {css} from '@emotion/react'

const kanbanCardStyles =css`
  margin-bottom: 1rem;
  padding: 0.6rem 1rem;
  border: 1px solid gray;
  border-radius: 1rem;
  list-style: none;
  background-color: rgba(255,255,255,0.4);
  text-align: left;
  &:hover{
    box-shadow: 0 0.2rem 0.2rem rgba(0,0,0,0.2), inset 0 1px #fff;
  }
`

const kanbanCardTitleStyles=css`
  min-height: 3rem;
`
const kanbanCardStatusStyles=css`
  text-align: right;
  font-size: 0.8rem;
  color: #333;
`

const MINUTE =60*1000;
const HOUR =60 * MINUTE;
const DAY = 24 * HOUR;

const UPDATE_INTERVAL = MINUTE;

const KanbanCard=({title,createTime})=>{
  const [displayTime,setDisplayTime]=useState(createTime);
  useEffect(()=>{
    const updateDisplayTime = () => {
      const timePassed= new Date() - new Date(createTime);
      let relativeTime = "刚刚";
      if (MINUTE <= timePassed && timePassed < HOUR){
        relativeTime = `${Math.ceil(timePassed / MINUTE)} 分钟前`;
      }else if (HOUR <= timePassed && timePassed < DAY){
        relativeTime = `${Math.ceil(timePassed / HOUR )} 小时前`;
      }else if (DAY <= timePassed) {
        relativeTime = `${Math.ceil(timePassed / DAY )} 天前`;
      }
      setDisplayTime(relativeTime);
    };

    const intervalId = setInterval(updateDisplayTime,UPDATE_INTERVAL);
    updateDisplayTime();

    return function cleanup(){
      clearInterval(intervalId);
    };
  },[createTime]);
  const handleDragStart= (evt) => {
    evt.dataTransfer.effectAllowed="move";
    evt.dataTransfer.setData('text/plain',title);
  };

  return(
    <li css={kanbanCardStyles} draggable="true" onDragStart={handleDragStart}>
      <div css={kanbanCardTitleStyles}>{title}</div>  
      <div css={kanbanCardStatusStyles}>{displayTime}</div>
    </li>
  );
};

const KanbanNewCard = ({ onSubmit }) => {
  const [title,setTitle] = useState('');
  const inputElem = useRef(null);
  useEffect(()=>{
    inputElem.current.focus();
  },[]);
  const handleChange =(evt)=>{
    setTitle(evt.target.value)
  };
  const handleKeyDown = (evt) => {
    if (evt.key === 'Enter'){
      onSubmit(title)
    }
  };

  return (
    <li css={kanbanCardStyles}>
      <h3>添加新卡片</h3>
      <div css={
        css`
         ${kanbanCardTitleStyles}

         & > input[type="text"] {
            width: 80%

         }
        `
      }>
        <input type="text" value={title} ref={inputElem} onChange={handleChange} onKeyDown={handleKeyDown} ></input>
      </div>
    </li>
  );
};

function formatDate(date) {
  return date.getFullYear() + '-' + 
         String(date.getMonth() + 1).padStart(2, '0') + '-' + 
         String(date.getDate()).padStart(2, '0') + ' ' + 
         String(date.getHours()).padStart(2, '0') + ':' + 
         String(date.getMinutes()).padStart(2, '0') + ':' + 
         String(date.getSeconds()).padStart(2, '0');
}
const DATA_STORE_KEY= 'kanban-data-store'
function App() {
  const [todoList,setTodoList]=useState([
    // {
    //   id:1,
    //   title:'开发任务-1',
    //   status:'todo',
    //   createTime:'2025-09-28 23:12:00'
    // },
    // {
    //   id:2,
    //   title:'开发任务-2',
    //   status:'todo',
    //   createTime:'2022-05-22 18:15:02'
    // },
    // {
    //   id:3,
    //   title:'开发任务-3',
    //   status:'todo',
    //   createTime:'2022-05-22 18:15:03'
    
    // }
  ]);
  const [ongoingList,setOngoingList]=useState([
    // {
    //   id:4,
    //   title:'开发任务-4',
    //   status:'ongoing',
    //   createTime:'2022-05-22 18:15:04'
    // },
    // {
    //   id:5,
    //   title:'开发任务-5',
    //   status:'ongoing',
    //   createTime:'2022-05-22 18:15:05'
    // },
    // {
    //   id:6,
    //   title:'开发任务-6',
    //   status:'ongoing',
    //   createTime:'2022-05-22 18:15:06'
    // },
    // {
    //   id:7,
    //   title:'开发任务-7',
    //   status:'ongoing',
    //   createTime:'2022-05-22 18:15:07'
    // },
    // {
    //   id:8,
    //   title:'开发任务-8',
    //   status:'ongoing',
    //   createTime:'2022-05-22 18:15:08'
    // }
  ]);
  const [doneList,setDoneList]=useState([

  //   {
  //   id:9,
  //   title:'开发任务-9',
  //   status:'done',
  //   createTime:'2022-05-22 18:15:09'
  // },
  // {
  //   id:10,
  //   title:'开发任务-10',
  //   status:'done',
  //   createTime:'2022-05-22 18:15:10'
  // },
  // {
  //   id:11,
  //   title:'开发任务-11',
  //   status:'done',
  //   createTime:'2022-05-22 18:15:11'
  // },
  // {
  //   id:12,
  //   title:'开发任务-12',
  //   status:'done',
  //   createTime:'2022-05-22 18:15:12'
  // },
  // {
  //   id:13,
  //   title:'开发任务-13',
  //   status:'done',
  //   createTime:'2025-07-22 18:15:13'
  // }
  ]);
  const [isLoading,setIsLoading]=useState(true);
  const [showAdd,setShowAdd]=useState(false);

  useEffect(()=>{
    const data=window.localStorage.getItem(DATA_STORE_KEY)
    setTimeout(()=>{
      if (data){
        const kanbanColumnData=JSON.parse(data);
        setTodoList(kanbanColumnData.todoList);
        setOngoingList(kanbanColumnData.ongoingList);
        setDoneList(kanbanColumnData.doneList);
      }
      setIsLoading(false);
    },1000)
  },[]);
  const handleSaveAll = ()=>{ 
    const data=JSON.stringify({
      todoList,
      ongoingList,
      doneList
    });
    window.localStorage.setItem(DATA_STORE_KEY,data);
  };
  const handleAdd=(evt)=>{
    setShowAdd(true);
  };
  const handleSubmit = (title) => {
    // 使用辅助函数格式化日期
    const formattedDate = formatDate(new Date());
    setTodoList(currentTodoList => [
      {title, createTime: formattedDate, id: todoList.length + 1, status: 'todo'},
      ...currentTodoList
    ])
    // todoList.unshift({title, createTime: formattedDate, id: todoList.length + 1, status: 'todo'});
    // setShowAdd(false)
  }

  const KanbanBoard = ({ children }) => (
    // <main className="kanban-board">{ children}</main>
    <main css={css`
      flex: 10;
      display: flex;
      flex-direction: row;
      gap: 1rem; 
      margin: 0 1rem 1rem;
      max-height: 40%;
    `}>
    {children}</main>
  );  

const COLUMN_BG_COLORS={
  loading: '#E3E3E3',
  todo: '#C9AF97',
  ongoing: "#FFE799",
  done: "#C0E8BA"
};

  const KanbanColumn = ({ 
    title, 
    status, 
    dataList, 
    showAdd, 
    onAdd, 
    onSubmit, 
    className,
    bgColor, 
  }) => {
    const combinedClassName = `kanban-column ${className}`;
    const filteredList = dataList ? dataList.filter(item => item.status === status) : [];
    
    return (
      <section className={combinedClassName} css={css`
        flex: 1 1;
        border: 1px solid gray;
        border-radius: 1rem;
        height: 100%;
        display: flex;
        flex-direction: column;
        justify-content: space-between;
        background-color: ${bgColor};
        gap: 1rem;

        & > h2 {
          margin: 0.6rem 1rem;
          padding-bottom: 0.6rem;
          border-bottom: 1px solid gray;

          & > button {
            float: right;
            margin-top: 0.2rem;
            padding: 0.2rem 0.5rem;
            border: 0;
            border-radius: 1rem;
            height: 1.8rem;
            line-height: 1rem;
            font-size: 1rem;
          }
        }
        & > ul {
         flex: 1;
        flex-basis: 0;
        margin: 1rem;
        padding: 0;
        overflow-y: auto;
        max-height: 600px;
        scrollbar-width: thin;
        scrollbar-color: rgba(0, 0, 0, 0.3) transparent;
        }
      `}>
        <h2>
          {title}
          {status === 'todo' && (
            <button onClick={onAdd} disabled={showAdd}>&#8853;</button>
          )}
        </h2>
        <ul>
          {status === 'todo' && showAdd && <KanbanNewCard onSubmit={onSubmit}/>}
          {
            filteredList.map(props=>(
              <KanbanCard {...props} key={props.id}/>
            ))
          }
        </ul>
      </section>
    );
  }


  return (
    <div className="App">
      <header className="App-header">
        <h1>我的看板 <button onClick={handleSaveAll}>保存所有卡片</button></h1>
        <img src={logo} className="App-logo" alt="logo" />
      </header>
      <KanbanBoard>
        {
          isLoading?(
            <KanbanColumn title="读取中..." dataList={[]} bgColor={COLUMN_BG_COLORS.loading}></KanbanColumn>
          ):(<>
           <KanbanColumn 
            title="待处理"
            status="todo"
            dataList={todoList}
            showAdd={showAdd}
            onAdd={handleAdd}
            onSubmit={handleSubmit}
            className="column-todo"
            bgColor={COLUMN_BG_COLORS.todo}
           />
          </>)
        }
        <KanbanColumn 
          title="进行中"
          status="ongoing"
          dataList={ongoingList}
          className="column-ongoing"
          bgColor={COLUMN_BG_COLORS.ongoing}
        />
        <KanbanColumn 
          title="已完成"
          status="done"
          dataList={doneList}
          className="column-done"
          bgColor={COLUMN_BG_COLORS.done}
        />
      </KanbanBoard>
    </div>
  );
}

export default App;

