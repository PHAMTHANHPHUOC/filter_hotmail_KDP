
let currentPageData = {
    total: 0,
    page: 1,
    limit: 10
};

const optionListStatus = [
    { value: '', label: '------------------------' },
    { value: 'Active', label: 'Active' },
    { value: 'Terminated', label: 'Terminated' },
    { value: 'Closed', label: 'Closed' },
    { value: 'Locked', label: 'Locked' }
];

// Global function to format date time
function formatDateTime(isoString) {
    if (!isoString) return '';
    const date = new Date(isoString);
    if (isNaN(date.getTime())) return isoString;
    // Format: dd/MM/yyyy HH:mm:ss
    const pad = n => n.toString().padStart(2, '0');
    return `${pad(date.getDate())}/${pad(date.getMonth() + 1)}/${date.getFullYear()} ${pad(date.getHours())}:${pad(date.getMinutes())}:${pad(date.getSeconds())}`;
}
function formatDateOnly(isoString) {
    if (!isoString) return '';
    const date = new Date(isoString);
    if (isNaN(date.getTime())) return isoString;
    const pad = n => n.toString().padStart(2, '0');
    return `${pad(date.getDate())}/${pad(date.getMonth() + 1)}/${date.getFullYear()}`;
}

$(document).ready(function () {
    let allData = [];
    let filteredData = [];
    
    // Initialize date picker
    initializeDatePicker();

    function showLoading() {
        $("#data-table").html('<tr><td colspan="5" class="text-center"><i class="fa fa-spinner fa-spin"></i> Đang tải dữ liệu...</td></tr>');
    }

    function showError(message) {
        $("#data-table").html('<tr><td colspan="5" class="text-center text-danger">' + message + '</td></tr>');
    }

    function populateTable(data) {
        $("#data-table").empty();

        if (data.length === 0) {
            $("#data-table").html('<tr><td colspan="5" class="text-center text-muted">Không tìm thấy dữ liệu phù hợp</td></tr>');
            return;
        }

        $.each(data, function (index, item) {
            let emailReceivedTime = '';
            let checktime = '';
            let status = '';
            if (item.history && item.history.length > 0) {
                emailReceivedTime = formatDateOnly(item.history[0].email_received_time);
                checktime = formatDateOnly(item.history[0].time_check);
                status = item.history[0].status;
            }
            var button = `
                <button
                    class="btn btn-primary btn-sm btn-read"
                    data-id="${item.profile_id}"
                >
                    Read
                </button>
                `;
            
            var row = '<tr>' +
                '<td>' + (item.profile_id || '') + '</td>' +
                '<td>' + (item.profile_name || '') + '</td>' +
                '<td>' + emailReceivedTime + '</td>' +
                '<td>' + checktime + '</td>' +
                '<td>' + (status || '') + '</td>' +
                '<td>' + button + '</td>' +
                '</tr>';

            $("#data-table").append(row);
        });


        // var button = '<button class="btn btn-primary btn-sm" data-id="\\" onclick="read_action_event(\'' + (1 || '') + '\', \'' + ('profile_1' || '') + '\', \'' + ('active' || '') + '\', \'' + (1 > 0 ? 1 || '' : '') + '\', \'' + (1 && 1 > 0 ? 1 || '' : '') + '\')">Read</button>';
        // let id=123;
        // var button = `
        // <button
        //     class="btn btn-primary btn-sm btn-read"
        //     data-id="${id}"
        // >
        //     Read
        // </button>
        // `;


        //     var row = '<tr>' +
        //         '<td>' + 1 + '</td>' +
        //         '<td>' + 'profile1' + '</td>' +
        //         '<td>' + 'null' + '</td>' +
        //         '<td>' + 'null' + '</td>' +
        //         '<td>' + 'Active' + '</td>' +
        //         '<td>' + button + '</td>' +
        //         '</tr>';

            // $("#data-table").append(row);
    }
    function read_action_event(profileID) {
        console.log("click thành công nè", profileID);

        // Open the mail detail page with the correct profile ID
        // fetch(`/read_mail_action/${profileID}`, {
        //   method: 'GET'
        // })
        // .then(response => {
        //   if (response.ok) {
        //     return response.text();
        //   }
        //   throw new Error('Network response was not ok');
        // })
        // .then(html => {
        //   // Open in a new window or handle the response
        //   window.open(`/read_mail_action/${profileID}`, '_blank');
        // })
        // .catch(error => {
        //   console.error('Error:', error);
        // });
      
        pywebview.api.open_child_app(profileID)
        
      }
    async function searchBtn() {
        const loading = document.getElementById("loading");
        const data_table = document.getElementById("data-table");
        var profileName = document.getElementById('searchProfileName').value;
        var profileId = document.getElementById('searchProfileId').value;
        // Lấy nguyên giá trị status, không cần toLowerCase
        let status = ($('#selectProfile').val() ?? "");
        // Get date range
        let dateRange = {}
        let checkDateRange = getSelectedDateRange()
        if (checkDateRange) {
            dateRange = getSelectedDateRange();
        }
        
        upLoading(loading, data_table)

        let profileNameArray = profileName.split("\n").map(k => k.trim()).filter(k => k !== "");
        let profileIdArray = profileId.split("\n").map(k => k.trim()).filter(k => k !== "");
        try {
            let payload = {
                profileId: profileIdArray,
                profileName: profileNameArray,
                status: status
            };
            if (dateRange) {
                payload.dateRange = dateRange;
            }
            const response = await fetch("search__action", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify(payload)

            })

            if (!response.ok) {
                stopLoading(loading);
                return
            }
            const result = await response.json();
            filteredData = result.data;
            total = result.total;
            page = result.page;
            limit = result.limit;

            stopLoading(loading);
            populateTable(filteredData);
            renderPaginate(total, page, limit);
            // renderSummaryBar(total, result.status_counts);
            // fillStatusDropdown(result.status_counts); // Tự động fill dropdown status sau khi tìm kiếm

        } catch (error) {
            data_table.innerHTML = `<div class="error">Lỗi xảy ra khi tìm kiếm</div>`;
        }
    }
    function upLoading(loading, data_table) {
        loading.style.display = "block";
        data_table.innerHTML = "";
    }
    function stopLoading(loading) {
        loading.style.display = "none";
    }
    function clearSearch() {
        $('#searchProfileName, #selectProfile, #searchProfileId').val('');
        // Clear date range
        selectedStartDate = null;
        selectedEndDate = null;
        // Reset time to defaults
        startHour = 0;
        startMinute = 0;
        endHour = 23;
        endMinute = 59;
        $('#dateRangeInput').val('');
        updateDateInputs();
        // Không reset limit, giữ nguyên giá trị hiện tại
        getData();
    }


    function renderSummaryBar(total, status_counts) {
        const container = document.getElementById('summary-bar-dynamic');
        if (!container) return;
        container.innerHTML = '';
        container.innerHTML += `<strong><span>Total: </span><span>${total}</span></strong>`;
        if (status_counts) {
            const colors = {
                terminated: 'red',
                closed: 'gray',
                active: 'green',
                locked: 'z`'
            };
            const keys = Object.keys(status_counts);
            keys.forEach((status, idx) => {
                const color = colors[status] || 'black';
                container.innerHTML += ` | <strong><span style="color:${color}">${status.charAt(0).toUpperCase() + status.slice(1)}: </span><span>${status_counts[status]}</span></strong>`;
            });
        }
    }

    function fillStatusDropdown() {
        const select = document.getElementById('selectProfile');

        var i = 0;
        optionListStatus.forEach(optData => {
            const opt = document.createElement('option');
            if (i === 0) {
                opt.selected = true;
            }
            opt.value = optData.value;
            opt.textContent = optData.label;
            select.appendChild(opt);
            i++;
        });
    }

    function getData() {
        showLoading();
        $.ajax({
            url: "get_profile",
            method: 'GET',
            dataType: 'json',
   
            success: function (response) {
                console.log('API Response:', response);
                var result = response;
                page = result['page'];
                limit = result['limit'];
                allData = result['data'] || [];
                total = result['total'];
                status_counts = result['status_counts'] || {};
                filteredData = [...allData];
                populateTable(filteredData);
                renderPaginate(total, page, limit);
                currentPageData = { total, page, limit };
                renderSummaryBar(total, status_counts);
            },
            error: function (xhr, status, error) {
                console.error('API Error:', error);
                var errorMessage = 'Lỗi khi tải dữ liệu: ' + error;
                showError(errorMessage);
            },
        });
    }

    async function fetchPage(page) {
        try {
            const total = currentPageData.total;
            const limit = currentPageData.limit;
            const response = await fetch(`paginate_page/${page}?total=${total}&limit=${limit}`, {
                method: "GET",
            })

            if (!response.ok) {
                const text = await response.text();
                throw new Error(text);
            }

            const result = await response.json()
            const data = result.result
            setTimeout(() => {
                renderPaginate(total, page, limit);
                populateTable(data);
                //sử dụng limit hiện tại
                currentPageData = { ...currentPageData, page: page };
                window.addEventListener('load', () => {
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                });
            }, 100);

        } catch (error) {
            console.error('Error fetching page:', error);
        }
    }

    function renderPaginate(total, page, limit) {
        const pages = Math.ceil(total / limit);
        const current = page;
        let html = '';
        html += `<li class="previous"><a href="#" class="big-arrow">&laquo;</a></li>`;
        for (let i = 1; i <= pages; i++) {
            html += `<li><button   ${i === current ? 'disabled' : ''}>${i}</button></li>`;
        }
        html += `<li class="next"><a href="#" class="big-arrow">&raquo;</a></li>`;
        document.getElementById("paginate_page").innerHTML = `<ul>${html}</ul>`;

        currentPageData = { total, page, limit };
    }
    function showSummaryBar() {
        const total = currentPageData.total;
        const summary_bar_total = document.querySelector('.summary-bar-total');
        summary_bar_total.textContent = `${total}`;
    }
    function refreshPage() {
        clearSearch();
        getData();
    }
    // Event handlers
    $('#btnSearch').click(searchBtn);
    $('#btnRefresh').click(getData);
    $('#btnClear').click(clearSearch);
    $('#btnRefresh').click(refreshPage);
    $('#paginate_page').on('click', 'button', function () {
        const page = parseInt($(this).text());
        fetchPage(page);
    });
    $('#searchProfileName, #searchBrowserId, #searchProfileId').keypress(function (e) {
        if (e.which === 13) {
            timKiem();
        }
    });


    fillStatusDropdown();
    getData();
    

    $(document).on('click', '.btn-read', function () {
    const index = $(this).data('id');
    console.log("click");
    read_action_event(index);
});



    // Add modal HTML to the page
    if (!document.getElementById('detailModal')) {
        $('body').append(`
            <div class="modal fade" id="detailModal" tabindex="-1" role="dialog" aria-labelledby="detailModalLabel" aria-hidden="true">
                <div class="modal-dialog modal-lg" role="document">
                    <div class="modal-content">
                                                <div class="modal-header">
                            <h5 class="modal-title" id="detailModalLabel">Chi tiết Email</h5>
                       
                        </div>
                        <div class="modal-body" id="modalBody">
                            <!-- Content will be populated here -->
                        </div>
                        <div class="modal-footer">
                            <button type="button" class="btn btn-secondary" onclick="$('#detailModal').modal('hide')">Đóng</button>
                        </div>
                    </div>
                </div>
            </div>
        `);
    }

});

// Helper function to get badge class based on status
function getStatusBadgeClass(status) {
    switch(status?.toLowerCase()) {
        case 'active': return 'success';
        case 'terminated': return 'danger';
        case 'closed': return 'secondary';
        case 'locked': return 'warning';
        default: return 'info';
    }
}

// Function to open detail window
async function openDetailWindow(profileId, profileName, status, emailReceivedTime, checkTime) {
    try {
        // First, get detailed profile data
        const detailResponse = await fetch(`/get_profile_detail?profileId=${encodeURIComponent(profileId)}`);
        
        if (detailResponse.ok) {
            const profileDetail = await detailResponse.json();
            
            // Then open detail window with all the data
            const response = await fetch(`/open_detail_window?profileId=${encodeURIComponent(profileId)}&profileName=${encodeURIComponent(profileName)}&status=${encodeURIComponent(status)}&emailReceivedTime=${encodeURIComponent(emailReceivedTime)}&checkTime=${encodeURIComponent(checkTime)}&profileData=${encodeURIComponent(JSON.stringify(profileDetail))}`);
            
            if (response.ok) {
                const result = await response.json();
                console.log('Detail window opened:', result.message);
            } else {
                console.error('Failed to open detail window');
            }
        } else {
            console.error('Failed to get profile detail');
        }
    } catch (error) {
        console.error('Error opening detail window:', error);
    }
}




// từ đây trở xuống

// Date Range Picker functionality
let selectedStartDate = null;
let selectedEndDate = null;
let currentMonth = new Date();
let currentMonth2 = new Date(currentMonth.getFullYear(), currentMonth.getMonth() + 1, 1);



function initializeDatePicker() {
    console.log('Initializing date picker...');
    // Set default dates
    let today = new Date();
    let tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);
    
    selectedStartDate = null;
    selectedEndDate = null;
    
    updateDateInputs();
    renderCalendars();
    
                                                       // Event listeners
             $('#dateRangeInput').off('click').on('click', function(e) {
                 e.stopPropagation();
                 console.log('Date range input clicked');
                 
                 const picker = $('#dateRangePicker');
                 let isVisible = picker.is(':visible');
                

                 console.log(isVisible)
                 if (isVisible) {
                     picker.hide();
                 } else {
                     picker.show();
                     // Always adjust position when showing
                     setTimeout(() => {
                         adjustDatePickerPosition();
                     }, 10);
                 }
                 
                 console.log('After toggle - Date picker display:', picker.css('display'));
             });
             
             // Prevent closing when clicking inside the date picker container
             $('#dateRangePicker').on('click', function(e) {
                 e.stopPropagation();
             });
           
                       // Close picker when clicking outside
            $(document).off('click.datepicker').on('click.datepicker', function(e) {
                // Don't close if clicking inside the date picker or its container
                if (!$(e.target).closest('.date-picker-container').length && 
                    !$(e.target).closest('#dateRangePicker').length) {
                    $('#dateRangePicker').hide();
                }
            });
            
            // Reset position on window resize
            $(window).off('resize.datepicker').on('resize.datepicker', function() {
                if ($('#dateRangePicker').is(':visible')) {
                    adjustDatePickerPosition();
                }
            });
    
    // Preset range buttons
    $('.preset-btn').click(function(e) {
        e.stopPropagation();
        $('.preset-btn').removeClass('active');
        $(this).addClass('active');
        
        const range = $(this).data('range');
        setPresetRange(range);
    });
               // Apply and Clear buttons
           $('#applyDateRange').click(function(e) {
               e.stopPropagation();
               
               // Make sure we have valid dates before applying
               if (selectedStartDate && selectedEndDate) {
                   // Update the main input field with the selected range
                   updateDateRangeInput();
                   console.log('Applied date range:', selectedStartDate, 'to', selectedEndDate);
                   console.log('With times:', startHour + ':' + startMinute, 'to', endHour + ':' + endMinute);
                   
                   // Show success message (optional)
                   const startStr = formatDate(selectedStartDate);
                   const endStr = formatDate(selectedEndDate);
                   console.log(`Date range applied: ${startStr} - ${endStr}`);
               } else {
                   console.log('No valid date range selected');
                   alert('Please select both start and end dates before applying.');
                   return; // Don't close the picker if no valid dates
               }
               $('#dateRangePicker').hide();
           });
                       $('#clearDateRange').click(function(e) {
                e.stopPropagation();
                selectedStartDate = null;
                selectedEndDate = null;
                // Reset time to defaults
                startHour = 0;
                startMinute = 0;
                endHour = 23;
                endMinute = 59;
                updateDateInputs();
                updateDateRangeInput();
                $('#dateRangePicker').hide();
            });
    
    // Calendar navigation
    $('#prevMonth, #prevMonth2').click(function(e) {
        e.stopPropagation();
        if ($(this).attr('id') === 'prevMonth') {
            currentMonth.setMonth(currentMonth.getMonth() - 1);
        } else {
            currentMonth2.setMonth(currentMonth2.getMonth() - 1);
        }
        renderCalendars();
    });
    
    $('#nextMonth, #nextMonth2').click(function(e) {
        e.stopPropagation();
        if ($(this).attr('id') === 'nextMonth') {
            currentMonth.setMonth(currentMonth.getMonth() + 1);
        } else {
            currentMonth2.setMonth(currentMonth2.getMonth() + 1);
        }
        renderCalendars();
    });
    
         // Date input changes
     $('#startDate, #endDate').on('input', function(e) {
         e.stopPropagation();
         const dateStr = $(this).val();
         const date = parseDate(dateStr);
         if (date) {
             if ($(this).attr('id') === 'startDate') {
                 selectedStartDate = date;
             } else {
                 selectedEndDate = date;
             }
             renderCalendars();
         }
     });
     
     // Also handle when user finishes typing and leaves the input
     $('#startDate, #endDate').on('blur', function(e) {
         e.stopPropagation();
         const dateStr = $(this).val();
         const date = parseDate(dateStr);
         if (date) {
             if ($(this).attr('id') === 'startDate') {
                 selectedStartDate = date;
                 // Format the input to show the correct format
                 $(this).val(formatDate(date));
             } else {
                 selectedEndDate = date;
                 // Format the input to show the correct format
                 $(this).val(formatDate(date));
             }
             renderCalendars();
         } else if (dateStr.trim() !== '') {
             // Invalid date entered, show error or clear
             console.log('Invalid date format:', dateStr);
             $(this).val(''); // Clear invalid input
         }
     });
     
     // Prevent closing when clicking on date inputs
     $('#startDate, #endDate').on('click', function(e) {
         e.stopPropagation();
     });
     
     // Handle Enter key press in date inputs
     $('#startDate, #endDate').on('keypress', function(e) {
         if (e.which === 13) { // Enter key
             e.preventDefault();
             e.stopPropagation();
             $(this).blur(); // Trigger blur event to parse the date
         }
     });
     
     // Initialize time pickers
     initializeTimePickers();
}

function setPresetRange(range) {
    const today = new Date();
    const start = new Date(today);
    const end = new Date(today);
    
    switch(range) {
        case 'today':
            selectedStartDate = start;
            selectedEndDate = end;
            // Set default times for today
            startHour = 0;
            startMinute = 0;
            endHour = 23;
            endMinute = 59;
            break;
        case 'yesterday':
            start.setDate(start.getDate() - 1);
            end.setDate(end.getDate() - 1);
            selectedStartDate = start;
            selectedEndDate = end;
            // Set default times for yesterday
            startHour = 0;
            startMinute = 0;
            endHour = 23;
            endMinute = 59;
            break;
        case 'last7days':
            start.setDate(start.getDate() - 6);
            selectedStartDate = start;
            selectedEndDate = end;
            // Set default times for last 7 days
            startHour = 0;
            startMinute = 0;
            endHour = 23;
            endMinute = 59;
            break;
        case 'last15days':
            start.setDate(start.getDate() - 14);
            selectedStartDate = start;
            selectedEndDate = end;
            // Set default times for last 15 days
            startHour = 0;
            startMinute = 0;
            endHour = 23;
            endMinute = 59;
            break;
        case 'last30days':
            start.setDate(start.getDate() - 29);
            selectedStartDate = start;
            selectedEndDate = end;
            // Set default times for last 30 days
            startHour = 0;
            startMinute = 0;
            endHour = 23;
            endMinute = 59;
            break;
        case 'thisMonth':
            start.setDate(1);
            selectedStartDate = start;
            selectedEndDate = end;
            // Set default times for this month
            startHour = 0;
            startMinute = 0;
            endHour = 23;
            endMinute = 59;
            break;
        case 'lastMonth':
            start.setMonth(start.getMonth() - 1);
            start.setDate(1);
            end.setDate(0);
            selectedStartDate = start;
            selectedEndDate = end;
            // Set default times for last month
            startHour = 0;
            startMinute = 0;
            endHour = 23;
            endMinute = 59;
            break;
        case 'custom':
            // Keep current selection
            break;
    }
    
    updateDateInputs();
    renderCalendars();
}

function updateDateInputs() {
    if (selectedStartDate) {
        $('#startDate').val(formatDate(selectedStartDate));
        // Don't override time display with date's time, keep the selected time
        updateTimeDisplay('start', startHour, startMinute);
    }
    
    if (selectedEndDate) {
        $('#endDate').val(formatDate(selectedEndDate));
        // Don't override time display with date's time, keep the selected time
        updateTimeDisplay('end', endHour, endMinute);
    }
}

// Global variables for time picker
let startHour = 0;
let startMinute = 0;
let endHour = 23;
let endMinute = 59;

function initializeTimePickers() {
    // Start time picker
    $('#startTimeDisplay').off('click').on('click', function(e) {
        e.stopPropagation();
        $('#startTimeDropdown').toggle();
        $('#endTimeDropdown').hide();
    });
    
    // End time picker
    $('#endTimeDisplay').off('click').on('click', function(e) {
        e.stopPropagation();
        $('#endTimeDropdown').toggle();
        $('#startTimeDropdown').hide();
    });
    
    // Time number clicks
    $('.time-number').off('click').on('click', function(e) {
        e.stopPropagation();
        const value = $(this).data('value');
        const isStart = $(this).closest('#startTimeDropdown, #startHourNumbers, #startMinuteNumbers').length > 0;
        const isHour = $(this).closest('#startHourNumbers, #endHourNumbers').length > 0;
        
        if (isStart) {
            if (isHour) {
                startHour = parseInt(value);
            } else {
                startMinute = parseInt(value);
            }
            updateTimeDisplay('start', startHour, startMinute);
        } else {
            if (isHour) {
                endHour = parseInt(value);
            } else {
                endMinute = parseInt(value);
            }
            updateTimeDisplay('end', endHour, endMinute);
        }
        
        // Update selected state
        $(this).siblings().removeClass('selected');
        $(this).addClass('selected');
    });
    
    // Close time dropdowns when clicking outside
    $(document).off('click.timepicker').on('click.timepicker', function(e) {
        if (!$(e.target).closest('.time-picker').length) {
            $('.time-dropdown').hide();
        }
    });
    
    // Initialize default selections
    updateTimeDisplay('start', startHour, startMinute);
    updateTimeDisplay('end', endHour, endMinute);
}

function updateTimeDisplay(type, hour, minute) {
    const display = type === 'start' ? '#startTimeDisplay' : '#endTimeDisplay';
    const hourNumbers = type === 'start' ? '#startHourNumbers' : '#endHourNumbers';
    const minuteNumbers = type === 'start' ? '#startMinuteNumbers' : '#endMinuteNumbers';
    
    // Update display
    $(display).text(`${hour} : ${minute.toString().padStart(2, '0')}`);
    
    // Update selected states
    $(hourNumbers).find('.time-number').removeClass('selected');
    $(hourNumbers).find(`[data-value="${hour}"]`).addClass('selected');
    
    $(minuteNumbers).find('.time-number').removeClass('selected');
    $(minuteNumbers).find(`[data-value="${minute.toString().padStart(2, '0')}"]`).addClass('selected');
}

function updateDateRangeInput() {
    if (selectedStartDate && selectedEndDate) {
        const startStr = formatDate(selectedStartDate);
        const endStr = formatDate(selectedEndDate);
        $('#dateRangeInput').val(`${startStr} - ${endStr}`);
    } else {
        $('#dateRangeInput').val('');
    }
}

function renderCalendars() {
    renderCalendar('calendarBody', currentMonth, selectedStartDate, selectedEndDate);
    renderCalendar('calendarBody2', currentMonth2, selectedStartDate, selectedEndDate);
    
    $('#currentMonth').text(formatMonthYear(currentMonth));
    $('#currentMonth2').text(formatMonthYear(currentMonth2));
}

function renderCalendar(containerId, month, startDate, endDate) {
    const container = document.getElementById(containerId);
    const year = month.getFullYear();
    const monthIndex = month.getMonth();
    
    const firstDay = new Date(year, monthIndex, 1);
    const lastDay = new Date(year, monthIndex + 1, 0);
    const startDay = firstDay.getDay();
    const daysInMonth = lastDay.getDate();
    
    let html = '<div class="calendar-grid">';
    
    // Weekday headers
    const weekdays = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'];
    weekdays.forEach(day => {
        html += `<div class="calendar-weekday">${day}</div>`;
    });
    
    // Previous month days
    for (let i = 0; i < startDay; i++) {
        const prevDate = new Date(year, monthIndex, -startDay + i + 1);
        html += `<div class="calendar-day other-month">${prevDate.getDate()}</div>`;
    }
    
    // Current month days
    for (let day = 1; day <= daysInMonth; day++) {
        const currentDate = new Date(year, monthIndex, day);
        const isToday = isSameDay(currentDate, new Date());
        const isSelected = (startDate && isSameDay(currentDate, startDate)) || 
                          (endDate && isSameDay(currentDate, endDate));
        const isInRange = startDate && endDate && 
                         currentDate >= startDate && currentDate <= endDate;
        
        let classes = 'calendar-day';
        if (isToday) classes += ' today';
        if (isSelected) classes += ' selected';
        if (isInRange) classes += ' in-range';
        
        html += `<div class="${classes}" data-date="${currentDate.toISOString().split('T')[0]}">${day}</div>`;
    }
    
    // Next month days
    const remainingDays = 42 - (startDay + daysInMonth);
    for (let day = 1; day <= remainingDays; day++) {
        const nextDate = new Date(year, monthIndex + 1, day);
        html += `<div class="calendar-day other-month">${nextDate.getDate()}</div>`;
    }
    
    html += '</div>';
    container.innerHTML = html;
    
    // Add click handlers
    $(container).find('.calendar-day:not(.other-month)').click(function(e) {
        e.stopPropagation(); // Prevent event bubbling
        const dateStr = $(this).data('date');
        const clickedDate = new Date(dateStr);
        
        if (!selectedStartDate || (selectedStartDate && selectedEndDate)) {
            selectedStartDate = clickedDate;
            selectedEndDate = null;
        } else {
            if (clickedDate < selectedStartDate) {
                selectedEndDate = selectedStartDate;
                selectedStartDate = clickedDate;
            } else {
                selectedEndDate = clickedDate;
            }
        }
        
        updateDateInputs();
        renderCalendars();
        
        // Don't close the picker, let user continue selecting or click Apply
    });
}

function formatDate(date) {
    const month = (date.getMonth() + 1).toString().padStart(2, '0');
    const day = date.getDate().toString().padStart(2, '0');
    const year = date.getFullYear();
    return `${month}/${day}/${year}`;
}

function formatMonthYear(date) {
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    return `${months[date.getMonth()]} ${date.getFullYear()}`;
}

function parseDate(dateStr) {
    if (!dateStr || dateStr.trim() === '') return null;
    
    const parts = dateStr.split('/');
    if (parts.length === 3) {
        const month = parseInt(parts[0]) - 1;
        const day = parseInt(parts[1]);
        const year = parseInt(parts[2]);
        
        // Validate the date
        const date = new Date(year, month, day);
        if (date.getFullYear() === year && 
            date.getMonth() === month && 
            date.getDate() === day) {
            return date;
        }
    }
    return null;
}

function isSameDay(date1, date2) {
    return date1.getFullYear() === date2.getFullYear() &&
           date1.getMonth() === date2.getMonth() &&
           date1.getDate() === date2.getDate();
}

// Function to adjust date picker position to prevent overflow
function adjustDatePickerPosition() {
    const picker = $('#dateRangePicker');
    const container = $('.date-picker-container');
    
    // Reset any previous overflow classes first
    picker.removeClass('overflow-right overflow-bottom');
    
    // Force a reflow to get accurate measurements
    picker[0].offsetHeight;
    
    const pickerRect = picker[0].getBoundingClientRect();
    const viewportWidth = window.innerWidth;
    const viewportHeight = window.innerHeight;
    
    console.log('Picker rect:', pickerRect);
    console.log('Viewport:', viewportWidth, 'x', viewportHeight);
    
    // Check right overflow
    if (pickerRect.right > viewportWidth - 10) {
        console.log('Adding overflow-right class');
        picker.addClass('overflow-right');
    }
    
    // Check bottom overflow
    if (pickerRect.bottom > viewportHeight - 10) {
        console.log('Adding overflow-bottom class');
        picker.addClass('overflow-bottom');
    }
}

// Update search function to include date range
// function getSelectedDateRange() {
//     if (selectedStartDate && selectedEndDate) {
//         const startDateTime = new Date(selectedStartDate);

//         const endDateTime = new Date(selectedEndDate);
    

//         // Chuyển đổi sang múi giờ Việt Nam (UTC+7)
//         const vietnamOffset = 7 * 60; // 7 giờ = 420 phút
        
//         // Tạo thời gian Việt Nam bằng cách thêm offset
//         const startVN = new Date(startDateTime.getTime() + (vietnamOffset * 60 * 1000));
//         const endVN = new Date(endDateTime.getTime() + (vietnamOffset * 60 * 1000));
        
//         console.log('Start VN:', startVN.toISOString());
//         console.log('End VN:', endVN.toISOString());
        
//         // Trả về dạng ISO với múi giờ Việt Nam (thay Z bằng +07:00)
//         const startISO = startVN.toISOString().replace('Z', '+07:00');
//         const endISO = endVN.toISOString().replace('Z', '+07:00');
        
//         return {
//             start: startISO,
//             end: endISO
//         };
//     }
//     return null;
// }
function getSelectedDateRange() {
    if (selectedStartDate && selectedEndDate) {

        function parseDateVN(inputDateStr) {
            let date = new Date(inputDateStr);
            // Format ngày kiểu dd/mm/yyyy theo múi giờ Việt Nam
            let vnDateStr = date.toLocaleString('en-GB', {
                timeZone: 'Asia/Ho_Chi_Minh',
                day: '2-digit',
                month: '2-digit',
                year: 'numeric'
            });
            // Tách dd/mm/yyyy
            let [day, month, year] = vnDateStr.split('/');
            return `${year}-${month}-${day}`; // format về yyyy-mm-dd
        }

        let startFormatted = parseDateVN(selectedStartDate);
        let endFormatted = parseDateVN(selectedEndDate);


        console.log(startFormatted)
        console.log(endFormatted)

        return {
            start: startFormatted,
            end: endFormatted
        };
    }
    return null;
}




