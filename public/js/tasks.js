{
  let tasks = [];

  document.addEventListener('DOMContentLoaded', () => {
    const token = localStorage.getItem('token');
    const taskInfo = document.querySelector('.taskInfo');

    const formContainer = document.createElement('div');
    formContainer.classList.add('formContainer');
    formContainer.innerHTML = `
    <h3 style="margin-top:0; color: white">Create New Task</h3>
    <input type="text" id="createTitle" placeholder="Title" style="width:100%; padding:8px; margin-bottom:10px; box-sizing:border-box;" required><br>
    <input type="text" id="createDesc" placeholder="Description" style="width:100%; padding:8px; margin-bottom:10px; box-sizing:border-box;"><br>
    <input type="date" id="createDate" style="width:100%; padding:8px; margin-bottom:15px; box-sizing:border-box;" required><br>
  <label style="color:white; display:block; margin-bottom:4px;">Priority:</label>
    <select id="createPriority" style="width:100%; padding:8px; margin-bottom:10px; box-sizing:border-box;">
      <option value="low">Low</option>
      <option value="medium" selected>Medium</option>
      <option value="high">High</option>
    </select><br>
    <input type="text" id="createLocation" placeholder="Location" style="width:100%; padding:8px; margin-bottom:10px; box-sizing:border-box;"><br>
    <input type="text" id="createNotes" placeholder="Notes" style="width:100%; padding:8px; margin-bottom:15px; box-sizing:border-box;"><br>    
    <button id="createBtn" style="background:#28a745; color:white; border:none; padding:10px 15px; cursor:pointer; border-radius:4px; width:100%;">Create</button>\`;
`;

    document.body.append(formContainer);
    const createBtn = document.getElementById('createBtn');
    const createTitle = document.getElementById('createTitle');
    const createDesc = document.getElementById('createDesc');
    const createDate = document.getElementById('createDate');
    const createPriority = document.getElementById('createPriority');
    const createLocation = document.getElementById('createLocation');
    const createNotes = document.getElementById('createNotes');

    const saveTask = document.getElementById('save_task');
    const task_title = document.getElementById('task_title');
    const task_date = document.getElementById('task_date');
    const task_description = document.getElementById('task_description');
    const task_priority = document.getElementById('task_priority');
    const task_location = document.getElementById('task_location');
    const task_notes = document.getElementById('task_notes');

    const getHeaders = () => ({
      'Authorization': `Bearer ${token || ''}`,
      'Content-Type': 'application/json'
    });

    const loadTasks = async () => {
      try {
        const url = new URL(location.href);
        let page = +(url.searchParams.get("page")) || 1;

        if (!page || page < 0 || page > 1000000) {
          page = 1;
        }

        const limit = 5;
        const response = await fetch(`/tasks?page=${page}&limit=${limit}`, {
          method: 'GET',
          headers: getHeaders(),
        });

        if (!response.ok) {
          window.location.href = '/tasks/beno?page=1';
          return;
        }

        const result = await response.json();
        console.log(result);

        const pages = Math.ceil(result.count / limit);
        const taskPagesContainer = document.querySelector('#task_pages_container');

        if (taskPagesContainer) {
          taskPagesContainer.innerHTML = '';
          if (pages > 0) {
            for (let i = 1; i <= pages; i++) {
              const a = document.createElement('a');
              a.href = '/tasks/beno?page=' + i;
              a.textContent = i;
              if (page === i) {
                a.classList.add('active');
              }
              taskPagesContainer.appendChild(a);
            }
          }
        }

        taskInfo.innerHTML = '';
        tasks = result && Array.isArray(result.result) ? result.result : [];

        if (tasks.length === 0) {
          taskInfo.textContent = 'Task chka';
          return;
        }

        tasks.forEach(task => {
          const taskCard = document.createElement('div');
          taskCard.classList.add('taskCard');

          const title = document.createElement('h3');
          title.textContent = task.title || 'not title';
          title.style.margin = '0 0 8px 0';
          taskCard.appendChild(title);

          if (task.description) {
            const desc = document.createElement('p');
            desc.textContent = task.description;
            desc.style.margin = '0 0 8px 0';
            taskCard.appendChild(desc);
          }

          if (task.details) {
            const detailsDiv = document.createElement('div');
            detailsDiv.style.background = '#f8f9fa';
            detailsDiv.style.padding = '8px';
            detailsDiv.style.marginBottom = '8px';
            detailsDiv.style.borderRadius = '4px';
            detailsDiv.style.fontSize = '14px';
            detailsDiv.style.color = '#333';

            detailsDiv.innerHTML = `
            <div><strong>Priority:</strong> ${task.details.priority || 'medium'}</div>
            ${task.details.location ? `<div><strong>Location:</strong>${task.details.location}</div>` : ''}
            ${task.details.notes ? `<div><strong>Notes:</strong>${task.details.notes}</div>` : ''}
          `;
            taskCard.appendChild(detailsDiv);
          }

          const actionsContainer = document.createElement('div');
          actionsContainer.classList.add('actionsContainer');

          const updateBtn = document.createElement('button');
          updateBtn.className = 'btn btn-primary updateBtn';
          updateBtn.textContent = 'Update';
          updateBtn.addEventListener('click', () => updateTask(task));

          updateBtn.dataset.bsToggle = "modal";
          updateBtn.dataset.bsTarget = "#exampleModal";
          actionsContainer.appendChild(updateBtn);

          const deleteBtn = document.createElement('button');
          deleteBtn.textContent = 'Delete';
          deleteBtn.classList.add('deleteBtn');
          deleteBtn.addEventListener('click', () => deleteTask(task.id));
          actionsContainer.appendChild(deleteBtn);

          const wrapperDiv = document.createElement('div');
          wrapperDiv.className = 'form-check form-switch mb-3';

          const switchInput = document.createElement('input');
          switchInput.className = 'form-check-input';
          switchInput.type = 'checkbox';
          switchInput.role = 'switch';
          switchInput.id = `task_status_${task.id}`;
          switchInput.checked = !!task.completed;
          switchInput.addEventListener('change', (e) => changeComplete(e, task.id));

          const switchLabel = document.createElement('label');
          switchLabel.className = 'form-check-label';
          switchLabel.htmlFor = `task_status_${task.id}`;
          switchLabel.textContent = 'Mark as Urgent';

          wrapperDiv.appendChild(switchInput);
          wrapperDiv.appendChild(switchLabel);
          actionsContainer.appendChild(wrapperDiv);

          taskCard.appendChild(actionsContainer);
          taskInfo.appendChild(taskCard);
        });

      } catch (error) {
        console.error(error);
      }
    };

    createBtn.addEventListener('click', async () => {
      const title = createTitle.value.trim();
      const description = createDesc.value.trim();
      const task_date = createDate.value;

      const details = {
        priority: createPriority.value,
        location: createLocation.value.trim() || 'Yerevan',
        notes: createNotes.value.trim() || 'Notes',
      };

      if (!title || !task_date) {
        alert('Not title or description or task_date');
        return;
      }

      try {
        const response = await fetch('/tasks', {
          method: 'POST',
          headers: getHeaders(),
          body: JSON.stringify({title, description, task_date, details})
        });

        if (!response.ok) throw new Error('Server Error');

        createTitle.value = '';
        createDesc.value = '';
        createDate.value = '';
        createPriority.value = 'medium';
        createLocation.value = '';
        createNotes.value = '';

        await loadTasks();

      } catch (error) {
        console.error(error);
      }
    });

    const updateTask = async (task) => {
      if (saveTask) saveTask.dataset.taskId = task.id;
      if (task_title) task_title.value = task.title || '';

      if (task_date && task.task_date) {
        task_date.value = new Date(task.task_date).toISOString().split('T')[0];
      }
      if (task_description) task_description.value = task.description || '';

      if (task_priority) task_priority.value = task.details?.priority || 'medium';
      if (task_location) task_location.value = task.details?.location || '';
      if (task_notes) task_notes.value = task.details?.notes || '';
    };

    if (saveTask) {
      saveTask.addEventListener('click', async () => {
        const id = +saveTask.dataset.taskId;
        if (!id) return;

        const task = tasks.find(t => t.id === id);
        if (!task) return;

        const payload = {
          title: String(task_title.value).trim(),
          task_date: task_date.value ? new Date(task_date.value).toISOString() : new Date().toISOString(),
          description: String(task_description.value).trim(),
          completed: Boolean(task.completed),
          details: {
            priority: task_priority ? task_priority.value : 'medium',
            location: task_location ? task_location.value.trim() || null : null,
            notes: task_notes ? task_notes.value.trim() || null : null
          }
        };

        try {
          const response = await fetch(`/tasks/${id}`, {
            method: 'PUT',
            headers: getHeaders(),
            body: JSON.stringify(payload),
          });

          if (!response.ok) throw new Error('Server Error');
          window.location.reload();
        } catch (error) {
          console.error(error);
        }
      });
    }

    async function changeComplete(e, task_id) {
      try {
        const response = await fetch(`/tasks/${task_id}`, {
          method: 'PUT',
          headers: getHeaders(),
          body: JSON.stringify({
            completed: e.target.checked
          })
        });
        if (!response.ok) throw new Error('Failed to update status');
      } catch (error) {
        console.error(error);
        e.target.checked = !e.target.checked;
      }
    }

    async function deleteTask(id) {
      try {
        const response = await fetch(`/tasks/${id}`, {
          method: 'DELETE',
          headers: getHeaders(),
        });

        if (!response.ok) {
          throw new Error('Server Error');
        }

        await loadTasks();
      } catch (e) {
        console.error(e);
      }
    }

    loadTasks();
  });
}